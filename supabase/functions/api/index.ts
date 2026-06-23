import { createClient } from "@supabase/supabase-js";
import { createRemoteJWKSet, jwtVerify } from "jose";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-correlation-id",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const oauthIssuer = Deno.env.get("OAUTH2_ISSUER") ?? "";
const oauthAudience = Deno.env.get("OAUTH2_AUDIENCE") ?? "";
const jwksUrl = Deno.env.get("OAUTH2_JWKS_URL") ?? "";

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false }
});

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const authResult = await authenticateRequest(request);
  if (!authResult.ok) {
    return json({ error: authResult.error }, authResult.status);
  }

  const url = new URL(request.url);

  if (request.method === "GET" && url.pathname.endsWith("/health")) {
    return json({ status: "ok" });
  }

  if (request.method === "POST" && url.pathname.endsWith("/orders/sync")) {
    const body = await request.json().catch(() => null);
    if (!body) {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const correlationId =
      request.headers.get("x-correlation-id") ?? crypto.randomUUID();

    const { error } = await supabase.from("integration_events").insert({
      source: "salesforce",
      event_type: "order.sync.requested",
      correlation_id: correlationId,
      payload: body
    });

    if (error) {
      return json({ error: error.message, correlationId }, 500);
    }

    return json({ accepted: true, correlationId }, 202);
  }

  if (request.method === "POST" && url.pathname.endsWith("/accounts/sync")) {
    const body = await request.json().catch(() => null);
    if (!body) {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const { salesforceId } = body as Record<string, string>;
    if (!salesforceId) {
      return json({ error: "salesforceId is required" }, 422);
    }

    const correlationId =
      request.headers.get("x-correlation-id") ?? crypto.randomUUID();

    const { error } = await supabase.from("accounts").upsert(
      {
        salesforce_id:      salesforceId,
        name:               (body.name as string) ?? null,
        phone:              (body.phone as string) ?? null,
        email:              (body.email as string) ?? null,
        billing_address:    (body.billingAddress as string) ?? null,
        billing_city:       (body.billingCity as string) ?? null,
        billing_country:    (body.billingCountry as string) ?? null,
        created_date:       (body.createdDate as string) ?? null,
        last_modified_date: (body.lastModifiedDate as string) ?? null
      },
      { onConflict: "salesforce_id" }
    );

    if (error) {
      return json({ error: error.message, correlationId }, 500);
    }

    return json({ accepted: true, correlationId }, 202);
  }

  return json({ error: "Route not found" }, 404);
});

async function authenticateRequest(request: Request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

  if (!token) {
    return { ok: false as const, status: 401, error: "Missing bearer token" };
  }

  if (!oauthIssuer || !oauthAudience || !jwksUrl) {
    return {
      ok: false as const,
      status: 500,
      error: "OAuth2 validation is not configured"
    };
  }

  try {
    const jwks = createRemoteJWKSet(new URL(jwksUrl));
    const { payload } = await jwtVerify(token, jwks, {
      issuer: oauthIssuer,
      audience: oauthAudience
    });

    return { ok: true as const, subject: payload.sub };
  } catch {
    return { ok: false as const, status: 401, error: "Invalid bearer token" };
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });
}

