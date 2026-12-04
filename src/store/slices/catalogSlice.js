import {
  createId,
  getActiveStudent,
  guardStaffAction,
  makeAuditEntry,
} from '../helpers.js';
import { STAFF_ROLES } from '../../utils/permissions.js';
import { cduAmountSchema } from '../../utils/validation.js';

const VOUCHER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function createVoucherCode(existingOrders = []) {
  const used = new Set((existingOrders || []).map((entry) => entry.voucherCode).filter(Boolean));
  for (let attempt = 0; attempt < 40; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      suffix += VOUCHER_ALPHABET[Math.floor(Math.random() * VOUCHER_ALPHABET.length)];
    }
    const candidate = `BN-${suffix}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }
  return `BN-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function normalizeVoucherQuery(rawValue) {
  const cleaned = String(rawValue || '').trim().toUpperCase();
  if (!cleaned) return '';
  const match = cleaned.match(/BN-[A-Z0-9]{4,}/);
  return match ? match[0] : cleaned;
}

export function createCatalogSlice(set, get) {
  return {
    purchase: (itemOrId) => {
      const state = get();
      const activeStudent = getActiveStudent(state);
      const normalizedId = typeof itemOrId === 'string' ? itemOrId : itemOrId?.id;
      const item = state.catalog.find((entry) => entry.id === normalizedId);

      if (!item) {
        return { error: 'Benefício não encontrado.' };
      }
      const priceCheck = cduAmountSchema.safeParse(item.price);
      if (!priceCheck.success) {
        return { error: 'Preço inválido.' };
      }
      if (typeof item.stock === 'number' && item.stock <= 0) {
        return { error: 'Este benefício está sem estoque no momento.' };
      }
      if (activeStudent.available < item.price) {
        return { error: 'Saldo disponível insuficiente.' };
      }

      const nextCatalog =
        typeof item.stock === 'number'
          ? state.catalog.map((entry) =>
              entry.id === item.id ? { ...entry, stock: Math.max(0, entry.stock - 1) } : entry
            )
          : state.catalog;

      const now = new Date().toISOString();
      const voucherCode = createVoucherCode(state.orders);

      if (item.requiresApproval) {
        const order = {
          id: createId(),
          voucherCode,
          accountId: activeStudent.id,
          studentName: activeStudent.name,
          studentEnrollment: activeStudent.enrollment,
          studentClassroom: activeStudent.classroom,
          itemId: item.id,
          itemName: item.name,
          itemCategory: item.category || 'Benefício',
          amount: item.price,
          requiresApproval: true,
          status: 'pending',
          createdAt: now,
          decidedAt: null,
          decidedBy: null,
          redeemedAt: null,
          redeemedBy: null,
        };

        const tx = {
          id: createId(),
          type: 'reserve',
          label: `Pedido pendente: ${item.name}`,
          amount: item.price,
          date: now,
          orderId: order.id,
          voucherCode,
        };

        const nextStudents = state.students.map((student) =>
          student.id === activeStudent.id
            ? {
                ...student,
                available: student.available - item.price,
                reserved: student.reserved + item.price,
                transactions: [tx, ...(student.transactions || [])],
              }
            : student
        );

        set({
          catalog: nextCatalog,
          students: nextStudents,
          orders: [order, ...state.orders],
          audit: [
            makeAuditEntry(state, {
              action: 'Pedido enviado para aprovação',
              targetId: order.id,
              detail: `${item.name} (${item.price} CDU reservados · Nota ${voucherCode})`,
            }),
            ...state.audit,
          ],
        });

        return { order, requiresApproval: true };
      }

      const order = {
        id: createId(),
        voucherCode,
        accountId: activeStudent.id,
        studentName: activeStudent.name,
        studentEnrollment: activeStudent.enrollment,
        studentClassroom: activeStudent.classroom,
        itemId: item.id,
        itemName: item.name,
        itemCategory: item.category || 'Cantina',
        amount: item.price,
        requiresApproval: false,
        status: 'approved',
        createdAt: now,
        decidedAt: now,
        decidedBy: 'Compra direta',
        redeemedAt: null,
        redeemedBy: null,
      };

      const tx = {
        id: createId(),
        type: 'debit',
        label: `Compra: ${item.name}`,
        amount: item.price,
        date: now,
        orderId: order.id,
        voucherCode,
      };

      const nextStudents = state.students.map((student) =>
        student.id === activeStudent.id
          ? {
              ...student,
              available: student.available - item.price,
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        catalog: nextCatalog,
        students: nextStudents,
        orders: [order, ...state.orders],
        audit: [
          makeAuditEntry(state, {
            action: 'Compra de benefício',
            targetId: order.id,
            detail: `${item.name} (−${item.price} CDU · Comprovante ${voucherCode})`,
          }),
          ...state.audit,
        ],
      });

      return { receipt: tx, order, requiresApproval: false };
    },

    approveOrder: (orderId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR, STAFF_ROLES.CANTEEN],
        'aprovação de pedidos'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const order = state.orders.find(
        (entry) => entry.id === orderId && entry.status === 'pending'
      );
      if (!order) {
        return { error: 'Pedido pendente não encontrado.' };
      }

      const now = new Date().toISOString();
      const tx = {
        id: createId(),
        type: 'debit',
        label: `Pedido aprovado: ${order.itemName}`,
        amount: order.amount,
        date: now,
        orderId: order.id,
        voucherCode: order.voucherCode || null,
        responsible: staffMember.name,
      };

      const nextStudents = state.students.map((student) =>
        student.id === order.accountId
          ? {
              ...student,
              reserved: Math.max(0, student.reserved - order.amount),
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        orders: state.orders.map((entry) =>
          entry.id === orderId
            ? { ...entry, status: 'approved', decidedAt: now, decidedBy: staffMember.name }
            : entry
        ),
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Pedido aprovado',
            targetId: order.id,
            detail: `${order.itemName} (${order.amount} CDU) para ${order.studentName}`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true };
    },

    rejectOrder: (orderId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR, STAFF_ROLES.CANTEEN],
        'recusa de pedidos'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const order = state.orders.find(
        (entry) => entry.id === orderId && entry.status === 'pending'
      );
      if (!order) {
        return { error: 'Pedido pendente não encontrado.' };
      }

      const now = new Date().toISOString();
      const nextCatalog = state.catalog.map((entry) =>
        entry.id === order.itemId && typeof entry.stock === 'number'
          ? { ...entry, stock: entry.stock + 1 }
          : entry
      );

      const tx = {
        id: createId(),
        type: 'release',
        label: `Pedido recusado (estorno): ${order.itemName}`,
        amount: order.amount,
        date: now,
        orderId: order.id,
        responsible: staffMember.name,
      };

      const nextStudents = state.students.map((student) =>
        student.id === order.accountId
          ? {
              ...student,
              available: student.available + order.amount,
              reserved: Math.max(0, student.reserved - order.amount),
              transactions: [tx, ...(student.transactions || [])],
            }
          : student
      );

      set({
        catalog: nextCatalog,
        orders: state.orders.map((entry) =>
          entry.id === orderId
            ? { ...entry, status: 'rejected', decidedAt: now, decidedBy: staffMember.name }
            : entry
        ),
        students: nextStudents,
        audit: [
          makeAuditEntry(state, {
            action: 'Pedido recusado',
            targetId: order.id,
            detail: `${order.itemName} (${order.amount} CDU devolvidos a ${order.studentName})`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true };
    },

    redeemOrder: (codeOrId) => {
      const state = get();
      const guard = guardStaffAction(
        state,
        set,
        [STAFF_ROLES.TEACHER, STAFF_ROLES.DIRECTOR, STAFF_ROLES.CANTEEN],
        'validação e baixa de comprovante'
      );
      if (!guard.ok) {
        return { error: guard.error };
      }
      const { staffMember } = guard;

      const query = normalizeVoucherQuery(codeOrId);
      if (!query) {
        return { error: 'Informe o código do comprovante para validar.' };
      }

      const order = state.orders.find(
        (entry) =>
          entry.id === codeOrId ||
          (entry.voucherCode && entry.voucherCode.toUpperCase() === query)
      );

      if (!order) {
        return { error: 'Comprovante não encontrado. Verifique o código da nota.' };
      }
      if (order.status === 'pending') {
        return {
          error: 'Este pedido ainda aguarda aprovação antes da retirada na cantina.',
          order,
        };
      }
      if (order.status === 'rejected') {
        return { error: 'Este pedido foi recusado e não possui validade para retirada.', order };
      }
      if (order.status === 'redeemed') {
        set({
          audit: [
            makeAuditEntry(state, {
              action: 'Tentativa de reuso de comprovante bloqueada',
              targetId: order.id,
              detail: `Nota ${order.voucherCode || order.id} (${order.itemName}) já havia sido entregue por ${order.redeemedBy || 'equipe'}.`,
              overrideActor: {
                role: 'teacher',
                id: staffMember.id,
                name: staffMember.name,
              },
            }),
            ...state.audit,
          ],
        });
        return {
          error: `Comprovante ${order.voucherCode || ''} já foi utilizado anteriormente por ${order.redeemedBy || 'atendente'}.`,
          alreadyRedeemed: true,
          order,
        };
      }

      const now = new Date().toISOString();
      const updatedOrder = {
        ...order,
        status: 'redeemed',
        redeemedAt: now,
        redeemedBy: staffMember.name,
      };

      set({
        orders: state.orders.map((entry) => (entry.id === order.id ? updatedOrder : entry)),
        audit: [
          makeAuditEntry(state, {
            action: 'Comprovante validado e entregue',
            targetId: order.id,
            detail: `Nota ${order.voucherCode || order.id} · ${order.itemName} entregue a ${order.studentName}`,
            overrideActor: {
              role: 'teacher',
              id: staffMember.id,
              name: staffMember.name,
            },
          }),
          ...state.audit,
        ],
      });

      return { success: true, order: updatedOrder };
    },
  };
}
