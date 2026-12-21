import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createTeamDynamixClient, TeamDynamixClientError } from '../src/client/index.js';
import { server, specPath } from './setup-msw.js';

const ATTACHMENT_ID = '3f2504e0-4f89-11d3-9a0c-0305e82c3301';
const TICKET_ATTACHMENTS = [
  {
    ID: ATTACHMENT_ID,
    Name: 'screenshot.png',
    Size: 1234,
    AttachmentType: 9,
    ItemID: 42,
  },
];

const createClient = () =>
  createTeamDynamixClient({
    tenant: 'api',
    tokenProvider: () => 'token',
    specPath,
    runtimeValidationMode: 'fail-open',
  });

describe('SDK attachments domain', () => {
  it('lists attachments from a ticket', async () => {
    server.use(
      http.get('https://api.teamdynamix.com/api/10/tickets/42', () =>
        HttpResponse.json({ ID: 42, Title: 'Printer down', Attachments: TICKET_ATTACHMENTS }, { status: 200 }),
      ),
    );

    const { client } = await createClient();
    const attachments = await client.attachments.listTicketAttachments({ appId: 10, ticketId: 42 });

    expect(attachments).toEqual(TICKET_ATTACHMENTS);
  });

  it('returns an empty list when the ticket has no attachments', async () => {
    server.use(
      http.get('https://api.teamdynamix.com/api/10/tickets/42', () =>
        HttpResponse.json({ ID: 42, Title: 'Printer down', Attachments: null }, { status: 200 }),
      ),
    );

    const { client } = await createClient();
    const attachments = await client.attachments.listTicketAttachments({ appId: 10, ticketId: 42 });

    expect(attachments).toEqual([]);
  });

  it('gets attachment metadata', async () => {
    server.use(
      http.get(`https://api.teamdynamix.com/api/attachments/${ATTACHMENT_ID}`, () =>
        HttpResponse.json(TICKET_ATTACHMENTS[0], { status: 200 }),
      ),
    );

    const { client } = await createClient();
    const attachment = await client.attachments.getAttachment({ attachmentId: ATTACHMENT_ID });

    expect(attachment).toEqual(TICKET_ATTACHMENTS[0]);
  });

  it('gets raw attachment content as binary data', async () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00, 0xff]);
    server.use(
      http.get(
        `https://api.teamdynamix.com/api/attachments/${ATTACHMENT_ID}/content`,
        () =>
          new HttpResponse(bytes, {
            status: 200,
            headers: { 'content-type': 'application/octet-stream' },
          }),
      ),
    );

    const { client } = await createClient();
    const content = await client.attachments.getAttachmentContent({ attachmentId: ATTACHMENT_ID });

    expect(content).toBeInstanceOf(ArrayBuffer);
    expect(new Uint8Array(content)).toEqual(bytes);
  });

  it('gets attachment content encoded as base64', async () => {
    const bytes = new TextEncoder().encode('hello attachment');
    server.use(
      http.get(
        `https://api.teamdynamix.com/api/attachments/${ATTACHMENT_ID}/content`,
        () =>
          new HttpResponse(bytes, {
            status: 200,
            headers: { 'content-type': 'application/octet-stream' },
          }),
      ),
    );

    const { client } = await createClient();
    const content = await client.attachments.getAttachmentContentBase64({ attachmentId: ATTACHMENT_ID });

    expect(content).toBe('aGVsbG8gYXR0YWNobWVudA==');
  });

  it('surfaces attachment HTTP errors as TeamDynamixClientError', async () => {
    server.use(
      http.get(`https://api.teamdynamix.com/api/attachments/${ATTACHMENT_ID}/content`, () =>
        HttpResponse.json({ message: 'forbidden' }, { status: 403 }),
      ),
    );

    const { client } = await createClient();
    const error = await client.attachments
      .getAttachmentContentBase64({ attachmentId: ATTACHMENT_ID })
      .catch((caught: unknown) => caught as TeamDynamixClientError);

    expect(error).toBeInstanceOf(TeamDynamixClientError);
    expect(error.code).toBe('HTTP_ERROR');
    expect(error.status).toBe(403);
    expect(error.schemaPath).toBe('/api/attachments/{id}/content');
  });
});
