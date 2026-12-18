"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Register() {
  const router = useRouter();
    const [name, setName] = useState("");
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
                                                  const { data, error } = await supabase.auth.signUp({
                                                        email,
                                                              password,
                                                                    options: { data: { full_name: name } },
                                                                        });
                                                                            setLoading(false);
                                                                                if (error) {
                                                                                      setMessage(error.message);
                                                                                            return;
                                                                                                }
                                                                                                    if (data.session) {
                                                                                                          router.push("/panel");
                                                                                                                return;
                                                                                                                    }
                                                                                                                        setMessage(data.user ? "Kayıt alındı. E-posta doğrulamasını tamamlayın." : "Kayıt tamamlanamadı.");
                                                                                                                          }

                                                                                                                            return (
                                                                                                                                <main className="authwrap">
                                                                                                                                      <Link href="/" className="brand">SHOP<span>IVO</span></Link>
                                                                                                                                            <form className="authcard" onSubmit={submit}>
                                                                                                                                                    <div className="eyebrow">SHOPIVO'YA KATIL</div>
                                                                                                                                                            <h1>İlk mağazanı aç.</h1>
                                                                                                                                                                    <label>
                                                                                                                                                                              Ad soyad
                                                                                                                                                                                        <input required value={name} onChange={e => setName(e.target.value)} placeholder="Adınız Soyadınız" />
                                                                                                                                                                                                </label>
                                                                                                                                                                                                        <label>
                                                                                                                                                                                                                  E-posta
                                                                                                                                                                                                                            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="ornek@mail.com" />
                                                                                                                                                                                                                                    </label>
                                                                                                                                                                                                                                            <label>
                                                                                                                                                                                                                                                      Şifre
                                                                                                                                                                                                                                                                <input type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder="En az 8 karakter" />
                                                                                                                                                                                                                                                                        </label>
                                                                                                                                                                                                                                                                                <button className="goldbtn full" disabled={loading}>
                                                                                                                                                                                                                                                                                          {loading ? "Hesap oluşturuluyor..." : "Hesap oluştur"}
                                                                                                                                                                                                                                                                                                  </button>
                                                                                                                                                                                                                                                                                                          {message && <p className="notice">{message}</p>}
                                                                                                                                                                                                                                                                                                                  <p className="muted">Zaten hesabın var mı? <Link href="/giris">Giriş yap</Link></p>
                                                                                                                                                                                                                                                                                                                        </form>
                                                                                                                                                                                                                                                                                                                            </main>
                                                                                                                                                                                                                                                                                                                              );
                                                                                                                                                                                                                                                                                                                              }
                                                                                                                                                                                                                                                                                                                              