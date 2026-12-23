from playwright.sync_api import sync_playwright
import json,time
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':390,'height':844})
 pg.on('pageerror',lambda e: print('error',str(e)[:200]))
 user={'id':'test','email':'example@example.com','aud':'authenticated','role':'authenticated','app_metadata':{},'user_metadata':{}}
 records=[]
 def serve(route):
  req=route.request;url=req.url
  data=[]
  if 'token?' in url:data={'access_token':'demo','refresh_token':'mock','expires_in':3600,'token_type':'bearer','user':user}
  elif 'auth/v1/user' in url:data=user
  elif 'qr_is_admin' in url:data=True
  elif 'qr_content' in url:
   if req.method=='POST':
    records.append({**req.post_data_json,'id':str(len(records))});data={'id':'0'}
   else:data=records
  elif 'storage/v1/object/qr-media' in url:data={'Key':'mock'}
  route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
 pg.route('https://demo.supabase.co/**',serve)
 pg.goto('http://127.0.0.1:3013/admin/login');pg.set_default_timeout(9000)
 pg.get_by_label('Email').fill('example@example.com');pg.get_by_label('Kata sandi').fill('demoonly')
 def btn(t):pg.get_by_role('button',name=t,exact=True).first.click()
 btn('Masuk');btn('Produk');btn('+ Tambah Produk')
 pg.get_by_label('Judul / nama').fill('Contoh Produk');pg.get_by_label('Harga satuan (Rp)').fill('75000');pg.get_by_label('Kategori').fill('Seminar')
 pg.locator('input[type=file]').first.set_input_files('public/images/QREATIVA_Premium.webp')
 pg.wait_for_timeout(600);btn('Publikasikan');pg.get_by_text('Contoh Produk',exact=True).wait_for()
 btn('Artikel');btn('+ Tambah Artikel');pg.get_by_label('Judul / nama').fill('Contoh Tulisan');pg.get_by_label('Foto utama').fill('/images/QREATIVA_Premium.webp')
 pg.locator('.tiptap').fill('Isi artikel baru');btn('Simpan draf');pg.get_by_text('Contoh Tulisan',exact=True).wait_for()
 assert records[0]['status']=='terbit' and records[1]['status']=='draft' and 'Isi artikel baru' in records[1]['data']['body']
 print('OK',pg.evaluate('document.body.scrollWidth'))
 b.close()
