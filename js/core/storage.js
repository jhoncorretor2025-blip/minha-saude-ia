/* Minha Saúde IA — armazenamento compartilhado e perfis isolados V7.93 */
(function(){
'use strict';
const K=window.MSA_K||window.K||{};
const LEGACY_KEYS={msa_dores:'msa2_dores',msa_consultas:'msa2_consultas',msa_meds:'msa2_meds',msa_exames:'msa2_exames',msa_perfil:'msa2_perfil',msa_vitais:'msa2_vitais',msa_lembretes:'msa2_lembretes',msa_vacinas:'msa2_vacinas',msa_familia:'msa2_familia',msa_documentos:'msa2_documentos'};
const SELECTED='msa2_familiar_selecionado',FAMILIES='msa2_familiares',SPACE='msa2_perfil_espacos_v1';
const SCOPED=new Set([
'msa2_ciclo_menstrual','msa2_dores','msa2_consultas','msa2_meds','msa2_exames','msa2_perfil',
'msa2_vitais','msa2_lembretes','msa2_vacinas','msa2_familia','msa2_documentos','msa2_nutri',
'msa2_suplementos','msa2_reacoes_alimentares','msa2_hidratacao','msa2_sono','msa2_bemestar',
'msa2_gatilhos','msa2_medicamentos_rotina','msa2_medicamentos_tomados','msa2_anticoncepcional',
'msa2_medidas_corporais','msa2_medidas','msa2_medicos_cadastrados','msa2_humor','msa2_metas_pessoais','msa2_historico_alteracoes','msa2_preferencias','msa2_historico_medico','msa2_alergias','msa2_condicoes','msa2_emergencia','msa2_atividade_fisica','msa2_alimentacao','msa2_peso','msa2_cintura','msa2_pressao','msa2_glicemia','msa2_documentos_medicos','msa2_alertas_saude','msa2_perguntas_consulta','msa2_integridade_lixeira'
]);
function backupCorrompido(k,raw){
 if(raw===null||raw===undefined)return false;
 try{window.msaStorage.setItem(k+'__corrompido_backup_'+Date.now(),String(raw));return true}catch(e){console.warn('[Minha Saúde IA] cópia do dado corrompido indisponível:',k,e);return false}
}
function parse(raw){try{return raw?JSON.parse(raw):null}catch(e){return null}}
function falhaDeGravacao(k,e){
 console.error('[Minha Saúde IA] falha ao salvar',k,e);
 const msg='⚠️ Não consegui salvar neste aparelho — faça backup/exporte agora. O conteúdo digitado foi mantido na tela; tente novamente após liberar espaço ou verificar as permissões do navegador.';
 try{if(window.msaToast)window.msaToast(msg);else if(!window.__msaStorageErrorAlert){window.__msaStorageErrorAlert=true;alert(msg);setTimeout(()=>{window.__msaStorageErrorAlert=false},5000)}}catch(_){}
}
function globalGet(k){
 let raw=null;
 try{
  raw=window.msaStorage.getItem(k);
  if(raw===null){const legacy=Object.keys(LEGACY_KEYS).find(x=>LEGACY_KEYS[x]===k&&window.msaStorage.getItem(x));if(legacy){raw=window.msaStorage.getItem(legacy);try{window.msaStorage.setItem(k,raw)}catch(e){console.warn('[Minha Saúde IA] migração não concluída',k,e)}}}
  if(raw===null||raw==='')return k==='msa2_humor'?{}:[];
  let parsed;try{parsed=JSON.parse(raw)}catch(e){backupCorrompido(k,raw);console.warn('[Minha Saúde IA] JSON corrompido preservado:',k,e);return k==='msa2_humor'?{}:[]}
  if(k==='msa2_humor'){if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))return parsed;backupCorrompido(k,raw);return {}}
  if(Array.isArray(parsed))return parsed;
  if(k===K.p&&parsed&&typeof parsed==='object')return [parsed];
  backupCorrompido(k,raw);console.warn('[Minha Saúde IA] formato inesperado preservado:',k);return [];
 }catch(e){console.warn('[Minha Saúde IA] leitura protegida:',k,e);return k==='msa2_humor'?{}:[]}
}
function globalSet(k,v){
 let json;try{json=JSON.stringify(v);if(typeof json!=='string')throw new Error('Conteúdo não serializável')}catch(e){falhaDeGravacao(k,e);return false}
 try{
  const old=window.msaStorage.getItem(k);
  if(old&&old!==json&&old.length<=300000&&!k.startsWith('msa2_backup_'))try{window.msaStorage.setItem('msa2_backup_'+k,old)}catch(e){console.warn('[Minha Saúde IA] cópia preventiva não coube; preservando tentativa principal',k,e)}
  window.msaStorage.setItem(k,json);
  if(window.msaStorage.getItem(k)!==json){falhaDeGravacao(k,new Error('Gravação não confirmada'));return false}
  return true;
 }catch(e){falhaDeGravacao(k,e);return false}
}
function selectedId(){try{const raw=window.msaStorage.getItem(SELECTED);let v=null;try{v=raw?JSON.parse(raw):null}catch(e){backupCorrompido(SELECTED,raw);return ''}if(raw!==null&&typeof v!=='string'){backupCorrompido(SELECTED,raw);return ''}return v||''}catch(e){console.warn('[Minha Saúde IA] perfil selecionado indisponível',e);return ''}}
function scopedKey(k){const id=selectedId(),healthAlert=/^msa2_(?:alerta_|anticoncepcional_alerta_)/.test(k);return id&&(SCOPED.has(k)||healthAlert)?SPACE+'_'+encodeURIComponent(id)+'_'+k:k}
function seedFamilySpace(id,k){
 const families=globalGet(FAMILIES),p=families.find(x=>String(x&&x.id)===String(id));
 if(!p)return undefined;
 if(k===K.p||k==='msa2_perfil'){
  const profile={};
  ['id','nome','nasc','idade','sexo','peso','altura','sangue','foto','alerg','cond','emerg','tel','circ','info','supl'].forEach(x=>{if(p[x]!==undefined&&p[x]!==null)profile[x]=p[x]});
  if(p.nascimento&&!profile.nasc)profile.nasc=p.nascimento;
  if(p.pesoKg&&!profile.peso)profile.peso=p.pesoKg;
  if(p.alturaCm&&!profile.altura)profile.altura=p.alturaCm;
  return [profile];
 }
 if(k===K.m||k==='msa2_meds')return Array.isArray(p.medicamentos)?p.medicamentos:[];
 if(k===K.c||k==='msa2_consultas')return Array.isArray(p.consultas)?p.consultas:[];
 if(k==='msa2_ciclo_menstrual')return [];
 if(k==='msa2_dores')return [];
 if(k==='msa2_exames')return [];
 if(k==='msa2_vitais')return [];
 if(k==='msa2_lembretes')return [];
 if(k==='msa2_vacinas')return [];
 if(k==='msa2_familia')return [];
 if(k==='msa2_documentos')return [];
 if(k==='msa2_nutri')return [];
 if(k==='msa2_suplementos')return [];
 if(k==='msa2_reacoes_alimentares')return [];
 if(k==='msa2_hidratacao')return [];
 if(k==='msa2_sono')return [];
 if(k==='msa2_bemestar')return [];
 if(k==='msa2_gatilhos')return [];
 if(k==='msa2_medicamentos_rotina')return [];
 if(k==='msa2_medicamentos_tomados')return [];
 if(k==='msa2_anticoncepcional')return [];
 if(k==='msa2_medidas_corporais')return [];
 return undefined;
}
function get(k){
 const physical=scopedKey(k);
 if(physical!==k){
  let raw=null;try{raw=window.msaStorage.getItem(physical)}catch(e){console.warn('[Minha Saúde IA] leitura de perfil protegida',physical,e);return k==='msa2_humor'?{}:[]}
  if(raw!==null){if(k==='msa2_humor'){try{const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))return parsed}catch(e){}backupCorrompido(physical,raw);return {}}return globalGet(physical)}
  const id=selectedId(),seed=seedFamilySpace(id,k);
  if(seed!==undefined){globalSet(physical,seed);return seed}
  return [];
 }
 return globalGet(k);
}
function syncFamilyMirror(k,v){
 const id=selectedId();if(!id)return;
 const families=globalGet(FAMILIES);if(!Array.isArray(families))return;
 const idx=families.findIndex(p=>String(p&&p.id)===String(id));if(idx<0)return;
 const member=Object.assign({},families[idx]);
 if(k===K.p||k==='msa2_perfil'){
  const profile=Array.isArray(v)?(v[0]||{}):(v||{});
  ['nome','nasc','idade','sexo','peso','altura','sangue','foto','alerg','cond','emerg','tel','circ','info','supl'].forEach(key=>{if(profile[key]!==undefined)member[key]=profile[key]});
 }else if(k===K.m||k==='msa2_meds')member.medicamentos=Array.isArray(v)?v:[];
 else if(k===K.c||k==='msa2_consultas')member.consultas=Array.isArray(v)?v:[];
 else return;
 families[idx]=member;globalSet(FAMILIES,families);
}
function syncSelectedFamilyProfile(){
 const id=selectedId();if(!id)return;
 const member=globalGet(FAMILIES).find(p=>String(p&&p.id)===String(id));if(!member)return;
 const key=scopedKey(K.p||'msa2_perfil'),current=globalGet(key),profile=Object.assign({},Array.isArray(current)?(current[0]||{}):(current||{}));
 ['nome','nasc','idade','sexo','peso','altura','sangue','foto','alerg','cond','emerg','tel','circ','info','supl'].forEach(k=>{if(member[k]!==undefined&&member[k]!==null)profile[k]=member[k]});
 globalSet(key,[profile]);
}
function set(k,v){const physical=scopedKey(k),ok=globalSet(physical,v);if(!ok)throw new Error('Não consegui salvar neste aparelho — faça backup/exporte agora.');syncFamilyMirror(k,v);return true}
function remove(k){try{return window.msaStorage.removeItem(scopedKey(k))===undefined}catch(e){return false}}
function has(k){try{return window.msaStorage.getItem(scopedKey(k))!==null}catch(e){return false}}
function clear(k){return remove(k)}
function raw(k){try{return window.msaStorage.getItem(scopedKey(k))}catch(e){return null}}
function setJSON(k,v){return set(k,v)}
window.MSAStorage={get,set,remove,has,clear,raw,setJSON,getGlobal:globalGet,setGlobal:globalSet,rawGlobal:k=>{try{return window.msaStorage.getItem(k)}catch(e){return null}},selectedProfileId:selectedId};
window.addEventListener('msa:familiares-atualizados',syncSelectedFamilyProfile);
})();