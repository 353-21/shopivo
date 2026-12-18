"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Login() {
  const router = useRouter();
    const [email, setEmail] = useState("");
      const [password, setPassword] = useState("");
        const [message, setMessage] = useState("");
          const [loading, setLoading] = useState(false);

            async function submit(e: React.FormEvent) {
                e.preventDefault();
                    if (!supabase) {
                          setMessage("Önce Supabase bağlantısını ortam değişkenlerine ekleyin.");
                                return;
                                    }
                                        setLoading(true);
                                            setMessage("");
                                                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                                                    setLoading(false);
                                                        if (error) {
                                                              setMessage(error.message);
                                                                    return;
                                                                        }
                                                                            if (data.session) {
                                                                                  setMessage("Giriş başarılı, panele yönlendiriliyorsunuz...");
                                                                                        router.push("/panel");
                                                                                            }
                                                                                              }

                                                                                                return (
                                                                                                    <main className="authwrap">
                                                                                                          <Link href="/" className="brand">SHOP<span>IVO</span></Link>
                                                                                                                <form className="authcard" onSubmit={submit}>
                                                                                                                        <div className="eyebrow">SHOPIVO HESABI</div>
                                                                                                                                <h1>Tekrar hoş geldin.</h1>
                                                                                                                                        <label>
                                                                                                                                                  E-posta
                                                                                                                                                            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="ornek@mail.com" />
                                                                                                                                                                    </label>
                                                                                                                                                                            <label>
                                                                                                                                                                                      Şifre
                                                                                                                                                                                                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Şifren" />
                                                                                                                                                                                                        </label>
                                                                                                                                                                                                                <button className="goldbtn full" disabled={loading}>
                                                                                                                                                                                                                          {loading ? "Giriş yapılıyor..." : "Giriş yap"}
                                                                                                                                                                                                                                  </button>
                                                                                                                                                                                                                                          {message && <p className="notice">{message}</p>}
                                                                                                                                                                                                                                                  <p className="muted">Hesabın yok mu? <Link href="/kayit">Mağazanı oluştur</Link></p>
                                                                                                                                                                                                                                                        </form>
                                                                                                                                                                                                                                                            </main>
                                                                                                                                                                                                                                                              );
                                                                                                                                                                                                                                                              }
                                                                                                                                                                                                                                                              