// Razorpay Curlec payment pages ("payment links"), for orders in Malaysia

interface Link { id: string; short_url?: string; /** created, partially_paid, paid, cancelled or expired */ status?: string; error?: { description?: string } }

async function curlec(path: string, body?: object): Promise<{ ok: boolean; status: number; link: Link }> {
  const key = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1/payment_links${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Basic ${key}`, ...(body && { "Content-Type": "application/json" }) },
    ...(body && { body: JSON.stringify(body) }),
  });
  return { ok: res.ok, status: res.status, link: await res.json() };
}

export async function makeLink(details: object): Promise<{ id: string; short_url: string }> {
  const { ok, status, link } = await curlec("", details);
  if (!ok || !link.short_url) throw new Error(link?.error?.description ?? `Razorpay HTTP ${status}`);
  return { id: link.id, short_url: link.short_url };
}

/** Makes sure nobody can pay on that page any more. False when it was paid already, or when Curlec can't say. */
export async function closeLink(id: string): Promise<boolean> {
  const shut = (link: Link) => link.status === "cancelled" || link.status === "expired";
  try {
    // Curlec refuses to close a page that is paid, or closed before. Its status then tells which.
    return shut((await curlec(`/${id}/cancel`, {})).link) || shut((await curlec(`/${id}`)).link);
  } catch (error) {
    console.error("[curlec] closeLink", id, error);
    return false;
  }
}
