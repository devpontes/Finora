from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 p.goto(sys.argv[1])
 p.set_default_timeout(3000)
 def click(t): p.get_by_text(t,exact=t!='Teste').first.click()
 p.locator('h2').first.wait_for()
 before=p.locator('h2').all_text_contents()
 print(before)
 click('Novo lançamento')
 p.fill('[name=name]','Teste')
 p.fill('[name=value]','25,90')
 p.get_by_label('Tipo').select_option(label='Transferência')
 p.get_by_label('Destino').select_option('2')
 click('Salvar')
 click('Teste')
 assert before==p.locator('h2').all_text_contents()
 p.get_by_label('Tipo').select_option(label='Despesa')
 click('Salvar')
 assert before[2]!=p.locator('h2').all_text_contents()[2]
 click('Teste')
 p.on('dialog',lambda d:d.accept())
 click('Excluir')
 assert before==p.locator('h2').all_text_contents()
 p.set_viewport_size({'width':375,'height':820})
 for t in ['Visão geral','Movimentações','Minhas contas','Metas']:
  click(t)
  assert p.evaluate("document.documentElement.scrollWidth<=375"),t
 print('OK')
