import type { Priority, Request, RequestStatus } from '../types/index.ts';

const emptyCounts: Record<RequestStatus, number> = {
  New: 0,
  'In progress': 0,
  'Waiting for customer': 0,
  Resolved: 0,
};

export const statuses = Object.keys(emptyCounts) as RequestStatus[];
const priorityRank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 };

export function countByStatus(requests: readonly Request[]) {
  const counts = { ...emptyCounts };
  for (const request of requests) counts[request.status] += 1;
  return counts;
}

export type InboxSort = 'created' | 'priority';

export function findRequests(
  requests: readonly Request[],
  status: RequestStatus | null,
  query: string,
  sort: InboxSort,
) {
  const term = query.trim().toLowerCase();
  const matches = requests.filter((request) => {
    if (status && request.status !== status) return false;
    if (!term) return true;
    return [
      request.id, `@${request.telegramUsername}`, request.type, request.assignedTo,
      request.originalMessage, request.summary,
    ].some((value) => value.toLowerCase().includes(term));
  });

  return matches.sort((a, b) => {
    if (sort === 'priority' && a.priority !== b.priority) {
      return priorityRank[a.priority] - priorityRank[b.priority];
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
}
