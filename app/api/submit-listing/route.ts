import { NextRequest, NextResponse } from 'next/server';

// Node runtime is required here (not edge) since we're forwarding
// multipart/form-data that includes a file.
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const webhookUrl = process.env.N8N_FORM_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      { error: 'N8N_FORM_URL is not set on the server. Add it to .env.local.' },
      { status: 500 }
    );
  }

  let incomingFormData: FormData;
  try {
    incomingFormData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: 'Could not read the submitted form data.' },
      { status: 400 }
    );
  }

  try {
    const n8nResponse = await fetch(webhookUrl, {
      method: 'POST',
      body: incomingFormData,
    });

    if (!n8nResponse.ok) {
      const details = await n8nResponse.text().catch(() => '');
      return NextResponse.json(
        { error: `n8n responded with status ${n8nResponse.status}`, details },
        { status: 502 }
      );
    }

    const data = await n8nResponse.json().catch(() => ({}));
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not reach the n8n workflow.', details: (err as Error).message },
      { status: 502 }
    );
  }
}
