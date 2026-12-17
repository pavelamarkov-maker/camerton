'use strict';
const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('#nav');
function closeMenu(){nav?.classList.remove('open');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','Открыть меню');}
toggle?.addEventListener('click',()=>{const open=!nav.classList.contains('open');nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const wasOpen=nav?.classList.contains('open');closeMenu();if(wasOpen)toggle.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu();});
window.matchMedia('(min-width:981px)').addEventListener('change',closeMenu);

const filters=document.querySelectorAll('[data-filter]');
filters.forEach(button=>button.addEventListener('click',()=>{const filter=button.dataset.filter;filters.forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});let count=0;document.querySelectorAll('[data-industry]').forEach(tile=>{const show=filter==='all'||tile.dataset.industry===filter;tile.hidden=!show;if(show)count++;});document.querySelector('#filter-status').textContent=`Показано решений: ${count}`;}));

const calc=document.querySelector('#calculator');
if(calc){
 const ids=['volume','minutes','review','automation','hourcost'];
 const fields=ids.map(id=>document.getElementById(id));
 const fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n);
 function calculate(){
  document.getElementById('automation-label').textContent=document.getElementById('automation').value+'%';
  if(fields.some(f=>!f.checkValidity()||f.value.trim()===''||!Number.isFinite(Number(f.value)))){
   document.getElementById('hours-result').textContent='—';document.getElementById('before-result').textContent='—';document.getElementById('after-result').textContent='—';document.getElementById('money-result').textContent='—';document.getElementById('calc-warning').textContent='Проверьте значения полей. Объём и время операции должны быть положительными, контроль и стоимость часа — неотрицательными.';return;
  }
  const [volume,minutes,review,automation,cost]=fields.map(f=>Number(f.value));
  const before=volume*minutes/60;
  const after=volume*(minutes*(1-automation/100)+review)/60;
  const saved=before-after;
  const output=document.getElementById('hours-result');output.replaceChildren(document.createTextNode(fmt(saved)+' '));
  const unit=document.createElement('span');unit.textContent='ч / мес.';output.appendChild(unit);
  document.getElementById('before-result').textContent=fmt(before)+' ч';
  document.getElementById('after-result').textContent=fmt(after)+' ч';
  document.getElementById('money-result').textContent=fmt(saved*cost)+' ₽ / мес.';
  document.getElementById('calc-warning').textContent=saved<0?'При этих допущениях контроль требует больше времени, чем высвобождает автоматизация. Пересмотрите сценарий до запуска пилота.':'Это оценка стоимости времени, а не гарантированная денежная экономия. Затраты на модель, инфраструктуру, внедрение и поддержку вычитаются отдельно.';
 }
 fields.forEach(f=>f.addEventListener('input',calculate));calculate();
}

const form=document.querySelector('#brief-form');
if(form){
 const requested=new URLSearchParams(location.search).get('industry');
 const industry=document.getElementById('industry');
 if(['banking','retail','developers','other'].includes(requested))industry.value=requested;
 let currentBrief='';
 function prepareBrief(e){
  e.preventDefault();if(!form.reportValidity())return;
  const get=id=>document.getElementById(id).value.trim();
  currentBrief=['БРИФ НА ПИЛОТ ИИ-АГЕНТОВ CAMERTON','',`Отрасль: ${industry.options[industry.selectedIndex].text}`,`Компания: ${get('company')}`,`Задача: ${get('task')}`,`Операций в месяц: ${get('count')||'Уточнить'}`,`Владелец процесса: ${get('owner')||'Уточнить'}`,`Ожидаемый результат: ${get('expected')||'Обсудить'}`,'','Следующий шаг: согласовать данные, критерии качества, сроки и стоимость пилота.','Контакт: Павел Марков, +7 915 303-18-51.','','Бриф подготовлен локально. Автоматическая отправка заявки не выполнялась.'].join('\n');
  const blob=new Blob(['\ufeff',currentBrief],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Camerton_Бриф_на_пилот.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  document.getElementById('brief-preview').value=currentBrief;document.getElementById('brief-result').hidden=false;document.getElementById('copy-status').textContent='';
 }
 form.addEventListener('submit',prepareBrief);
 document.getElementById('prepare-brief').addEventListener('click',prepareBrief);
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))prepareBrief(e);});
 document.getElementById('copy-brief').addEventListener('click',async()=>{
  const status=document.getElementById('copy-status');
  try{if(!navigator.clipboard)throw new Error('no clipboard');await navigator.clipboard.writeText(currentBrief);status.textContent='Текст скопирован.';}
  catch{const preview=document.getElementById('brief-preview');preview.focus();preview.select();status.textContent='Текст выделен. Используйте команду «Копировать» на вашем устройстве.';}
 });
}
