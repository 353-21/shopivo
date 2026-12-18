
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ShoppingBag, X } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type { Product, Store } from "@/lib/types";

interface CartItem {
  product: Product;
  quantity: number;
}

export default function Storefront() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<"cash_on_delivery" | "bank_transfer">("cash_on_delivery");

  const [orderMsg, setOrderMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      if (!supabase || !slug) {
        setLoading(false);
        return;
      }

      const { data: st } = await supabase
        .from("stores")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (st) {
        setStore(st as Store);

        const { data: prods } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", st.id)
          .eq("is_active", true)
          .order("created_at", { ascending: false });

        setProducts((prods as Product[]) || []);
      }

      setLoading(false);
    }

    load();
  }, [slug]);

  function addToCart(product: Product) {
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id
      );

      if (existing) {
        if (existing.quantity >= product.stock) return prev;

        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prev, { product, quantity: 1 }];
    });

    setCartOpen(true);
  }

  function removeFromCart(productId: string) {
    setCart((prev) =>
      prev.filter((item) => item.product.id !== productId)
    );
  }

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.product.price) * item.quantity,
    0
  );

  async function checkout(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!supabase || !store || cart.length === 0) return;

    setSubmitting(true);
    setOrderMsg("");

    const { data, error } = await supabase.rpc("create_order", {
      p_store_id: store.id,
      p_customer_name: customerName,
      p_customer_email: customerEmail || null,
      p_customer_phone: customerPhone,
      p_shipping_address: shippingAddress,
      p_payment_method: paymentMethod,
      p_items: cart.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      })),
    });

    setSubmitting(false);

    if (error) {
      setOrderMsg(`Sipariş oluşturulamadı: ${error.message}`);
      return;
    }

    setOrderMsg(
      `Siparişiniz alındı! Sipariş kodu: ${String(data).slice(0, 8)}`
    );

    setCart([]);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setShippingAddress("");
  }

  if (loading) {
    return (
      <main className="panelwrap shell">
        <p style={{ paddingTop: 80, color: "#aaa" }}>
          Yükleniyor...
        </p>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="authwrap">
        <Link href="/" className="brand">
          SHOP<span>IVO</span>
        </Link>

        <div className="authcard">
          <h1>Mağaza bulunamadı.</h1>
          <Link href="/" className="goldbtn full">
            Ana Sayfaya Dön
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="panelwrap">
      <nav className="nav shell">
        <Link href={`/magaza/${store.slug}`} className="brand">
          {store.name.toUpperCase()}
        </Link>

        <button
          className="navcta"
          onClick={() => setCartOpen(true)}
          style={{
            background: "transparent",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          <ShoppingBag size={16} />
          Sepet ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </button>
      </nav>

      <section className="shell">
        <div className="panelhead">
          <div>
            <div className="eyebrow">SHOPIVO MAĞAZA</div>
            <h1>{store.name}</h1>
            <p className="muted">{store.description}</p>
          </div>
        </div>

        <div className="grid3" style={{ marginTop: 28 }}>
          {products.map((product) => (
            <div className="card" key={product.id}>
              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  style={{
                    width: "100%",
                    height: 190,
                    objectFit: "cover",
                    borderRadius: 12,
                  }}
                />
              )}

              <h3>{product.name}</h3>
              <p className="muted">{product.description}</p>

              <div className="statnum">
                {Number(product.price).toLocaleString("tr-TR")} ₺
              </div>

              <button
                className="goldbtn full"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product)}
              >
                {product.stock > 0 ? "Sepete Ekle" : "Stokta Yok"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {cartOpen && (
        <div className="authwrap" style={{ zIndex: 20 }}>
          <div className="authcard" style={{ maxWidth: 600 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2>Sepetim</h2>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Sepeti kapat"
              >
                <X />
              </button>
            </div>

            {cart.map((item) => (
              <div
                key={item.product.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <span>
                  {item.product.name} × {item.quantity}
                </span>
                <button
                  onClick={() => removeFromCart(item.product.id)}
                >
                  Kaldır
                </button>
              </div>
            ))}

            <h3>
              Toplam: {total.toLocaleString("tr-TR")} ₺
            </h3>

            {cart.length > 0 && (
              <form onSubmit={checkout}>
                <input
                  required
                  placeholder="Ad Soyad"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />

                <input
                  type="email"
                  placeholder="E-posta"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />

                <input
                  required
                  placeholder="Telefon"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />

                <textarea
                  required
                  placeholder="Teslimat adresi"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                />

                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value as
                        | "cash_on_delivery"
                        | "bank_transfer"
                    )
                  }
                >
                  <option value="cash_on_delivery">
                    Kapıda Ödeme
                  </option>
                  <option value="bank_transfer">
                    Havale / EFT
                  </option>
                </select>

                <button
                  className="goldbtn full"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? "Gönderiliyor..." : "Siparişi Tamamla"}
                </button>
              </form>
            )}

            {orderMsg && <p>{orderMsg}</p>}
          </div>
        </div>
      )}
    </main>
  );
}
