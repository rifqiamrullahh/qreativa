"use client";
import {useState,useEffect} from "react";
import {db} from "../../lib/data";
import "./vendor.css";

const categories = ["Tas spunbond","Blocknote A5","Pulpen custom","Stiker","Pouch batik","Tumbler","Yoyo ID card","Kemasan","Cetak & sablon","Seminar kit"];
const stages = ["Riset publik","Dihubungi","Terkonfirmasi","Arsip"];
const blank = {name:"",category:categories[0],product:"",wa:"",price:"",unit:"pcs",moq:"",lead:"",date:"",stage:stages[0],notes:"",source:"",contact:""};
type Entry = typeof blank & {id?:string};
const fields = {name:"Nama vendor",product:"Produk dan spesifikasi",wa:"WhatsApp",price:"Harga acuan (Rp)",unit:"Satuan harga",moq:"MOQ dan satuan",lead:"Waktu produksi",date:"Tanggal cek",source:"URL produk",contact:"URL kontak"};
const keys = Object.keys(fields) as (keyof typeof fields)[];
function missing(x:Entry){return !x.wa || !Number(x.price) || !x.moq || !x.lead}
function phone(s:string){return s.replace(/\D/g,"").replace(/^0/,"62")}
function request(x:Entry){
 const msg="Halo tim "+x.name+", perkenalkan saya Rifqi dari Qreativa, Purwokerto. Kami sedang mencari pemasok untuk "+x.product+". Boleh dibantu info harga untuk kebutuhan 100 set acara, MOQ, spesifikasi dan biaya cetak logo, waktu produksi setelah desain disetujui, serta ongkir ke Purwokerto? Mohon info juga masa berlaku harga. Terima kasih.";
 return "https://wa.me/"+phone(x.wa)+"?text="+encodeURIComponent(msg);
}
export default function Vendors(){
 const [rows,setRows]=useState<Entry[]>([]),[draft,setDraft]=useState<Entry|null>(null);
 const [query,Q]=useState(""),[cat,C]=useState(""),[status,S]=useState(""),[sort,P]=useState(false);
 const [busy,B]=useState(true),[error,E]=useState(""),[msg,M]=useState("");
 async function refresh(){
   B(true); E("");
   try{
    const r=await db!.from("qr_vendors").select("id,name,details").order("name");
    if(r.error) throw r.error;
    setRows(r.data.map(x=>({...blank,...x.details,id:x.id,name:x.name})));
   }catch{E("Data gagal dimuat. Periksa koneksi dan coba lagi.")}
   finally{B(false)}
 }
 useEffect(()=>{void refresh()},[]);
 const shown=rows.filter(x=>(!cat||cat===x.category)&&(!status?x.stage!=="Arsip":status==="Kurang"?missing(x)&&x.stage!=="Arsip":status===x.stage)&&[x.name,x.category,x.product,x.wa,x.notes].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 if(sort)shown.sort((a,b)=>(Number(a.price)||Infinity)-(Number(b.price)||Infinity));
 async function save(x:Entry){
  const {id,name,...details}=x;
  if(!name.trim()||!x.product.trim()||(x.wa&&!/^628\d{7,12}$/.test(phone(x.wa)))||[x.source,x.contact].some(u=>u&&!/^https?:\/\//i.test(u))){
   E("Periksa nama, produk, nomor WA Indonesia dan tautan http/https.");return;
  }
  if(x.stage===stages[2]&&(missing(x)||!x.date)){E("Lengkapi WA, harga, MOQ, waktu produksi dan tanggal konfirmasi.");return}
  B(true);E("");
  try{
    const table=db!.from("qr_vendors"),data={name:name.trim(),details};
    const r=await (id?table.update(data).eq("id",id):table.insert(data)).select("id").single();
    if(r.error) throw r.error;
    setDraft(null);Q("");C(x.category);S(x.stage==="Arsip"?x.stage:"");M("Tersimpan • "+name);await refresh();
  }catch{E("Gagal menyimpan. Periksa akses dan koneksi.");B(false)}
 }
 if(draft)return <section className="qvendor"><form onSubmit={e=>{e.preventDefault();void save(draft)}}>
 <h3>{draft.id?"Edit":"Tambah"} vendor</h3>
 <div className="qgrid">
 {(["category","stage"] as const).map(k=><label key={k}>{k==="stage"?"Status":"Kategori"}<select value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}>{(k==="stage"?stages:categories).map(t=><option key={t}>{t}</option>)}</select></label>)}
 {keys.map(k=><label key={k}>{fields[k]}<input type={k==="price"?"number":k==="date"?"date":k==="wa"?"tel":k==="source"||k==="contact"?"url":"text"} min={k==="price"?1:undefined} required={["name","product","unit"].includes(k)} value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/></label>)}
 </div><label>Ketentuan harga dan riwayat penawaran<textarea rows={4} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
 {error&&<p role="alert">{error}</p>}
 <div className="qrow"><button disabled={busy} className="btn">Simpan</button><button disabled={busy} type="button" onClick={()=>{setDraft(null);E("")}}>Batal</button></div></form></section>;
 return <section className="qvendor">
 <div className="qrow"><strong>{shown.length} penawaran · {new Set(shown.map(x=>x.name)).size} vendor</strong>
 <button className="btn" disabled={busy} onClick={()=>{setDraft({...blank,category:cat||categories[0],date:new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Jakarta"})});M("");E("")}}>+ Tambah vendor</button></div>
 <div className="qgrid">
 <input aria-label="Cari vendor" placeholder="Cari produk, nama, WA…" value={query} onChange={e=>Q(e.target.value)}/>
 <select aria-label="Kategori" value={cat} onChange={e=>C(e.target.value)}><option value="">Semua kategori</option>{categories.map(s=><option key={s}>{s}</option>)}</select>
 <select aria-label="Status" value={status} onChange={e=>S(e.target.value)}><option value="">Semua aktif</option><option value="Kurang">Data belum lengkap</option>{stages.map(s=><option key={s}>{s}</option>)}</select>
 <select aria-label="Urutan" value={sort?"price":"name"} onChange={e=>P(e.target.value==="price")}><option value="name">Nama A–Z</option><option value="price">Harga terendah</option></select></div>
 <p>Harga publik perlu dikonfirmasi. Cocokkan satuan, jumlah dan spesifikasi sebelum membandingkan.</p>
 {busy?<p>Memuat…</p>:error?<p role="alert">{error} <button onClick={refresh}>Coba lagi</button></p>:<p role="status">{msg||(!shown.length?"Tidak ada hasil.":"")}</p>}
 <div className="qcards">{shown.map(x=><article key={x.id}>
 <small>{x.category} · {x.stage}</small><h3>{x.name}</h3><span>{x.product}</span>
 <strong>{Number(x.price)?"Rp"+Number(x.price).toLocaleString("id-ID")+" / "+x.unit:"Tanya harga"}</strong>
 <div>MOQ · {x.moq||"Tanya WA"}</div><div>Produksi · {x.lead||"Tanya WA"}</div>
 <p>{x.notes}</p><small>{x.wa} · Dicek {x.date||"—"}</small>
 <div className="qrow">{[x.source,x.contact].map((u,i)=>/^https?:\/\//i.test(u)&&<a key={i} href={u} target="_blank" rel="noopener noreferrer">{i?"Sumber WA":"Sumber produk"}</a>)}</div>
 <div className="qrow">{x.wa&&<a className="btn" href={request(x)} target="_blank" rel="noopener noreferrer">Tanya via WA</a>}<button onClick={()=>{setDraft(x);M("");E("");window.scrollTo(0,0)}}>Edit</button></div>
 </article>)}</div></section>
}