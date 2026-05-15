import { apiRequest } from './apiClient';
import type { CustomerTicket } from '../types/customer';
import type { TicketApi } from './customerShared';
import { mapTicket } from './customerShared';

export const ticketService = {
  async purchaseTickets(payload: { eventId: string; ticketTypeIndex: number; quantity: number }) {
    const response = await apiRequest<{ ticket: TicketApi }>('/tickets/purchase', {
      method: 'POST',
      body: payload,
    });

    return mapTicket(response.data.ticket);
  },

  async getMyTickets(filters: Record<string, string | number | undefined> = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
    });

    const response = await apiRequest<{ tickets: TicketApi[] }>(
      `/tickets/my-tickets${params.toString() ? `?${params.toString()}` : ''}`,
    );

    return {
      tickets: response.data.tickets.map(mapTicket),
      pagination: response.pagination,
    };
  },

  async getTicketById(id: string): Promise<CustomerTicket> {
    const response = await apiRequest<{ ticket: TicketApi }>(`/tickets/${id}`);
    return mapTicket(response.data.ticket);
  },

  async cancelTicket(id: string) {
    const response = await apiRequest<{ ticket: TicketApi }>(`/tickets/${id}/cancel`, {
      method: 'PATCH',
    });

    return mapTicket(response.data.ticket);
  },
};
