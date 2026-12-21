import { Buffer } from 'node:buffer';
import { z } from 'zod';
import type { TeamDynamixFetchClient } from '../client.js';
import { appIdSchema } from '../schemas/index.js';
import { executeSdkRoute } from './request.js';
import type { AttachmentApi, SdkRouteDefinition } from './types.js';

const nonEmptyIdSchema = z.union([z.string().trim().min(1), z.number().int().nonnegative()]);
const attachmentIdSchema = z.string().trim().min(1);

const ticketRoute: SdkRouteDefinition = {
  domain: 'tickets',
  methodName: 'listTicketAttachments',
  operationId: 'getAppIdTicketsId',
  path: '/api/{appId}/tickets/{id}',
  httpMethod: 'GET',
  tags: ['Tickets'],
  mutating: false,
  destructive: false,
};

const attachmentRoute: SdkRouteDefinition = {
  domain: 'referenceData',
  methodName: 'getAttachment',
  operationId: 'getAttachmentsId',
  path: '/api/attachments/{id}',
  httpMethod: 'GET',
  tags: ['Attachments'],
  mutating: false,
  destructive: false,
};

const attachmentContentRoute: SdkRouteDefinition = {
  domain: 'referenceData',
  methodName: 'getAttachmentContent',
  operationId: 'getAttachmentsIdContent',
  path: '/api/attachments/{id}/content',
  httpMethod: 'GET',
  tags: ['Attachments'],
  mutating: false,
  destructive: false,
};

export const createAttachmentsApi = (client: TeamDynamixFetchClient): AttachmentApi => {
  const fetchContent = async (attachmentId: string): Promise<ArrayBuffer> => {
    const data = await executeSdkRoute(client, attachmentContentRoute, {
      params: { path: { id: attachmentId } },
      parseAs: 'arrayBuffer',
    });
    return data as ArrayBuffer;
  };

  return {
    async listTicketAttachments(input) {
      const parsed = z.object({ appId: appIdSchema, ticketId: nonEmptyIdSchema }).parse(input);
      const ticket = await executeSdkRoute(client, ticketRoute, {
        params: { path: { appId: parsed.appId, id: parsed.ticketId } },
      });
      const attachments =
        ticket && typeof ticket === 'object' ? (ticket as { Attachments?: unknown }).Attachments : undefined;
      return Array.isArray(attachments) ? attachments : [];
    },

    async getAttachment(input) {
      const parsed = z.object({ attachmentId: attachmentIdSchema }).parse(input);
      return executeSdkRoute(client, attachmentRoute, {
        params: { path: { id: parsed.attachmentId } },
      });
    },

    async getAttachmentContent(input) {
      const parsed = z.object({ attachmentId: attachmentIdSchema }).parse(input);
      return fetchContent(parsed.attachmentId);
    },

    async getAttachmentContentBase64(input) {
      const parsed = z.object({ attachmentId: attachmentIdSchema }).parse(input);
      const content = await fetchContent(parsed.attachmentId);
      return Buffer.from(content).toString('base64');
    },
  };
};
