from playwright.sync_api import sync_playwright
import json,time
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':390,'height':844})
 pg.on('pageerror',lambda e: print('error',str(e)[:200]))
 user={'id':'test','email':'example@example.com','aud':'authenticated','role':'authenticated','app_metadata':{},'user_metadata':{}}
 records=[]
 leads=[dict(id=str(i),revision=1,name='Organisasi '+str(i),details=dict(stage='Baru',priority='A',rank=str(i+1),wa='628123456789'+str(i),hold='ya' if i==1 else '',segment='EO',ig='test_profile')) for i in range(100)]
 def serve(route):
  req=route.request;url=req.url
  data=[]
  if 'token?' in url:data={'access_token':'demo','refresh_token':'mock','expires_in':3600,'token_type':'bearer','user':user}
  elif 'auth/v1/user' in url:data=user
  elif 'qr_is_admin' in url:data=True
  elif 'qr_customers' in url:
   if req.method=='PATCH':
    leads[0].update(req.post_data_json);data=leads[0]
   elif req.method=='POST':
    data=dict(id='200',revision=1,**req.post_data_json);leads.append(data)
   else:data=leads
  elif 'qr_content' in url:
   if req.method=='POST':
    records.append({**req.post_data_json,'id':str(len(records))});data={'id':'0'}
   else:data=records
  elif 'storage/v1/object/qr-media' in url:data={'Key':'mock'}
  route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
 pg.route('https://demo.supabase.co/**',serve)
 pg.goto('http://127.0.0.1:3013/admin/crm');pg.set_default_timeout(9000)
 pg.get_by_label('Email').fill('example@example.com');pg.get_by_label('Kata sandi').fill('demoonly')
 def btn(t):pg.get_by_role('button',name=t,exact=True).first.click()
 btn('Masuk')
 pg.locator('aside').wait_for()
 for width in (320,360,390,430,768,1024,390):
  pg.set_viewport_size({'width':width,'height':844})
  mobile=width<=780
  assert pg.locator('#admin-toggle').is_visible()==mobile
  if mobile: btn('Menu')
  assert pg.locator('#admin-menu button').evaluate_all('els=>els.length===12 && els.every(e=>e.offsetHeight>=44 && e.offsetHeight<60 && e.scrollWidth<=e.clientWidth)')
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if mobile: btn('Tutup')
 pg.locator('.lead').first.wait_for()
 assert pg.locator('.lead').count()==100
 def fits():
  for w in (320,360,390,768,1024,390):
   pg.set_viewport_size({'width':w,'height':844})
   assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
 fits()
 pg.get_by_label('Jadwal').select_option('10 awal')
 assert pg.locator('.lead').count()==10
 pg.locator('.lead').nth(1).click()
 assert not pg.locator('a[href*="wa.me"]').count()
 btn('← Daftar prospek')
 pg.locator('.lead').first.click()
 fits()
 btn('Balasan paket')
 pg.evaluate("""() => {navigator.canShare = () => true; navigator.share = async ({files,text}) => {window.shared = [files[0].name, files[0].size, text]}}""")
 for name,price in [('Essential','35.000'),('Raras','75.000'),('Nurse Kit','85.000'),('Premium','100.000')]:
  pg.locator('.package-reply select').select_option(label=name)
  btn('Bagikan gambar & teks')
  fn,size,message=pg.evaluate('window.shared')
  assert fn=='Qreativa-'+name.replace(' ','-')+'.jpg' and size>300000 and price in message
  assert fn in pg.locator('.package-reply a[href*="wa.me"]').get_attribute('href')
  assert pg.locator('.package-reply a[href*="ig.me"]').count()
 fits()
 pg.evaluate('navigator.canShare=()=>false')
 btn('Bagikan gambar & teks')
 pg.get_by_text('Browser ini belum',exact=False).wait_for()
 btn('Pesan awal & lainnya')
 assert 'text=' in pg.locator('a[href*="wa.me"]').first.get_attribute('href')
 pg.locator('.sheet select').first.select_option('Dihubungi')
 from datetime import date,timedelta
 from zoneinfo import ZoneInfo
 from datetime import datetime
 today=datetime.now(ZoneInfo('Asia/Jakarta')).date()
 assert pg.locator('input[type=date]').first.input_value()==str(today+timedelta(days=3))
 pg.get_by_label('Catat interaksi baru').fill('Demo CRM')
 btn('Simpan')
 pg.locator('.lead').first.click()
 pg.get_by_text('Demo CRM',exact=False).first.wait_for()
 pg.locator('.sheet select').first.select_option('Penawaran')
 assert pg.locator('input[type=date]').first.input_value()==str(today+timedelta(days=7))
 btn('Simpan')
 pg.get_by_label('Jadwal').select_option('Follow-up')
 assert pg.locator('.lead').count()==1
 btn('+ Prospek')
 pg.get_by_label('Organisasi / unit').fill('Prospek baru')
 btn('Simpan')
 pg.get_by_text('Prospek baru tersimpan.').wait_for()
 print('CRM OK')
 b.close()
