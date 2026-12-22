from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(3500)
 state=[]
 def mock(r):
  u=r.request.url
  if '/rpc/finora_owner' in u:return r.fulfill(json=True)
  if '/token' in u:r.fulfill(json={'access_token':'mock','refresh_token':'mock','expires_in':3600,'token_type':'bearer','user':{'id':'mock-id'}})
  elif '/ledgers' in u:
   if r.request.method=='GET':r.fulfill(json=state)
   else:
    state[:]=[r.request.post_data_json]
    r.fulfill(json={'revision':state[0]['revision']})
  else:r.fulfill(json={'id':'mock-id'})
 p.route('https://test.supabase.co/**',mock)
 p.goto('http://localhost:3000')
 p.locator('#recover').wait_for()
 assert not p.locator('#create,#resend').count()
 p.fill('[name=email]','test@example.com')
 p.fill('[name=password]','Teste-Simulado123')
 p.click('.primary')
 for button,name,value in [('Nova conta','Banco teste','500,00'),('Novo lançamento','Pagamento','120,50')]:
  p.get_by_text(button,exact=True).click()
  p.fill('[name=name]',name)
  p.fill('[name=value]',value)
  p.get_by_text('Salvar',exact=True).click()
  p.locator('.overlay').wait_for(state='hidden')
 p.reload()
 p.get_by_text('Pagamento').wait_for()
 assert '379,50' in p.locator('h2').first.inner_text()
 print('OK reload, revision', state[0]['revision'])
