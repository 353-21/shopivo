
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Order, Profile, Store } from "@/lib/types";

export default function AdminPanel() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        router.push("/giris");
        return;
      }

      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userData.user.id)
        .single();

      if (!prof || prof.role !== "admin") {
        setAllowed(false);
        setLoading(false);
        return;
      }

      setAllowed(true);

      const [
        { data: allProf },
        { data: allStores },
        { data: allOrders },
      ] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("stores").select("*").order("created_at", { ascending: false }),
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
      ]);

      setProfiles((allProf as Profile[]) || []);
      setStores((allStores as Store[]) || []);
      setOrders((allOrders as Order[]) || []);
      setLoading(false);
    }

    load();
  }, [router]);

  if (loading) {
    return (
      <main className="panelwrap shell">
        <p style={{ paddingTop: 80, color: "#aaa" }}>
          Yükleniyor...
        </p>
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="authwrap">
        <Link href="/" className="brand">
          SHOP<span>IVO</span>
        </Link>

        <div className="authcard">
          <div className="eyebrow">YETKİSİZ ERİŞİM</div>
          <h1>Yönetici yetkisi gerekli.</h1>
          <p className="muted" style={{ textAlign: "left" }}>
            Bu alan yalnızca yönetici (admin) rolüne sahip kullanıcılar içindir.
          </p>
          <Link href="/panel" className="goldbtn full">
            Satıcı Paneline Dön
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="panelwrap">
      <nav className="nav shell">
        <Link href="/" className="brand">
          SHOP<span>IVO</span>
        </Link>

        <Link href="/panel" className="ghostbtn">
          <ArrowLeft size={15} /> Satıcı Paneli
        </Link>
      </nav>

      <section className="shell">
        <div className="panelhead">
          <div>
            <div className="eyebrow">YÖNETİCİ PANELİ</div>
            <h1>Platform Özeti</h1>
          </div>
        </div>

        <div className="grid3" style={{ marginTop: 28 }}>
          <div className="card">
            <div className="eyebrow">KULLANICILAR</div>
            <div className="statnum">{profiles.length}</div>
          </div>

          <div className="card">
            <div className="eyebrow">MAĞAZALAR</div>
            <div className="statnum">{stores.length}</div>
          </div>

          <div className="card">
            <div className="eyebrow">TOPLAM SİPARİŞ</div>
            <div className="statnum">{orders.length}</div>
          </div>
        </div>

        <div className="card tablewrap" style={{ marginTop: 28 }}>
          <h3 style={{ marginTop: 0 }}>Tüm Mağazalar</h3>

          <table className="tbl">
            <thead>
              <tr>
                <th>Mağaza</th>
                <th>Slug</th>
                <th>Tarih</th>
                <th>Vitrin</th>
              </tr>
            </thead>

            <tbody>
              {stores.map((s) => (
                <tr key={s.id}>
                  <td><b>{s.name}</b></td>
                  <td>{s.slug}</td>
                  <td>{new Date(s.created_at).toLocaleDateString("tr-TR")}</td>
                  <td>
                    <Link href={`/magaza/${s.slug}`} className="goldbtn">
                      Görüntüle
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
