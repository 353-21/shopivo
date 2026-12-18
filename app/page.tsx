import Link from "next/link";
import { ArrowRight, Store, Package, ShoppingBag, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  { icon: Store, title: "Kendi mağazan", text: "Markana özel isim, logo, renkler ve vitrin." },
    { icon: Package, title: "Kolay ürün yönetimi", text: "Ürün fotoğrafı yükle, fiyat ve stok bilgilerini düzenle." },
      { icon: ShoppingBag, title: "Sipariş takibi", text: "Kapıda ödeme ve havale/EFT siparişlerini tek panelden yönet." },
        { icon: ShieldCheck, title: "Satıcıya özel alan", text: "Her satıcı yalnızca kendi mağazasını ve siparişlerini yönetir." }
        ];

        export default function Home() {
          return <main>
              <nav className="nav shell">
                    <Link href="/" className="brand">SHOP<span>IVO</span></Link>
                          <div className="navlinks"><a href="#ozellikler">Özellikler</a><Link href="/giris">Giriş yap</Link><Link className="navcta" href="/kayit">Ücretsiz mağaza aç <ArrowRight size={16}/></Link></div>
                              </nav>
                                  <section className="hero shell">
                                        <div className="eyebrow"><Sparkles size={15}/> DİJİTAL TİCARETİN YENİ ADRESİ</div>
                                              <h1>İşini dijitale taşı.<br/><em>Mağazanı özgürce kur.</em></h1>
                                                    <p className="lead">Shopivo ile kendi online mağazanı oluştur, ürünlerini yayınla ve siparişlerini tek bir yerden yönet.</p>
                                                          <div className="actions"><Link className="goldbtn" href="/kayit">Hemen mağazanı oluştur <ArrowRight size={17}/></Link><a className="textlink" href="#ozellikler">Nasıl çalışır? <span>↓</span></a></div>
                                                                <div className="preview">
                                                                        <div className="previewbar"><i/><i/><i/><span>shopivo.com / magazan</span></div>
                                                                                <div className="previewbody">
                                                                                          <div className="previewtop"><b>YOUR STORE</b><span>Yeni Gelenler　 Kategoriler　 Hakkımızda</span><small>SEPET (0)</small></div>
                                                                                                    <div className="previewhero"><div><small>KOLEKSİYON  /  2026</small><h2>Tarzını<br/>yansıt.</h2><p>Seçtiklerin şimdi seninle.</p><button>ALIŞVERİŞE BAŞLA ↗</button></div><div className="productart"><div className="artcircle"/><div className="artbox"/></div></div>
                                                                                                            </div>
                                                                                                                  </div>
                                                                                                                      </section>
                                                                                                                          <section className="features shell" id="ozellikler">
                                                                                                                                <div className="sectionhead"><div className="eyebrow">SHOPIVO EKOSİSTEMİ</div><h2>Satış yapmak için<br/><em>ihtiyacın olan her şey.</em></h2></div>
                                                                                                                                      <div className="featuregrid">{features.map(({icon:Icon,title,text})=><article className="feature" key={title}><div className="featureicon"><Icon size={21}/></div><h3>{title}</h3><p>{text}</p></article>)}</div>
                                                                                                                                          </section>
                                                                                                                                              <section className="bottom shell"><div><div className="eyebrow">İLK ADIMINI AT</div><h2>Mağazanı kurmaya<br/>hazır mısın?</h2></div><Link className="goldbtn" href="/kayit">Shopivo'ya katıl <ArrowRight size={17}/></Link></section>
                                                                                                                                                  <footer className="shell footer"><Link href="/" className="brand">SHOP<span>IVO</span></Link><span>© 2026 Shopivo. Tüm hakları saklıdır.</span></footer>
                                                                                                                                                    </main>;
                                                                                                                                                    }
                                                                                                                                                    