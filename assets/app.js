const fileInput=document.getElementById('fileInput');
const uploadBtn=document.getElementById('uploadBtn');
const tableBody=document.querySelector('#fileTable tbody');
const output=document.getElementById('output');
const exportBtn=document.getElementById('exportBtn');
const titleRange=document.getElementById('titleLength');
const keywordRange=document.getElementById('keywordCount');
const titleValue=document.getElementById('titleValue');
const keywordValue=document.getElementById('keywordValue');
const bulkKeywordInput=document.getElementById('bulkKeywordInput');
const bulkKeywordBtn=document.getElementById('bulkKeywordBtn');
let filesData=[];

uploadBtn.addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',e=>{
  filesData=Array.from(e.target.files).map(f=>({
    name:f.name,
    title:f.name.replace(/\.[^/.]+$/,''),
    keywords:'',
  }));
  renderTable();
});

titleRange.addEventListener('input',()=>{titleValue.textContent=titleRange.value;enforceLimits();});
keywordRange.addEventListener('input',()=>{keywordValue.textContent=keywordRange.value;enforceLimits();});

bulkKeywordBtn.addEventListener('click',()=>{
  const newKw=bulkKeywordInput.value.trim();
  if(!newKw)return;
  const newList=newKw.split(/[,;|]+/).map(x=>x.trim().toLowerCase()).filter(Boolean);
  filesData.forEach(f=>{
    const existing=f.keywords.split(/[,;|]+/).map(x=>x.trim().toLowerCase()).filter(Boolean);
    const merged=[...new Set([...existing,...newList])];
    f.keywords=merged.slice(0,keywordRange.value).join(', ');
  });
  bulkKeywordInput.value='';
  renderTable();
});

function enforceLimits(){
  filesData.forEach(f=>{
    if(f.title.length>titleRange.value)f.title=f.title.slice(0,titleRange.value);
    const kws=f.keywords.split(/[,;|]/).filter(Boolean);
    if(kws.length>keywordRange.value)f.keywords=kws.slice(0,keywordRange.value).join(', ');
  });
  renderTable();
}

function renderTable(){
  tableBody.innerHTML='';
  filesData.forEach((f,i)=>{
    const row=document.createElement('tr');
    row.innerHTML=`<td>${f.name}</td>
      <td><input type='text' value='${f.title}' maxlength='${titleRange.value}' data-idx='${i}' data-type='title'></td>
      <td><textarea data-idx='${i}' data-type='keywords'>${f.keywords}</textarea></td>`;
    tableBody.appendChild(row);
  });
  output.classList.toggle('hidden',!filesData.length);
  document.querySelectorAll('input,textarea').forEach(el=>{
    el.addEventListener('input',e=>{
      const idx=e.target.dataset.idx;
      const type=e.target.dataset.type;
      filesData[idx][type]=e.target.value;
      enforceLimits();
    });
  });
}

exportBtn.addEventListener('click',()=>{
  const rows=[['Filename','Title','Keywords']];
  filesData.forEach(f=>rows.push([f.name,f.title,f.keywords]));
  const csv=CSV.toCSV(rows);
  const blob=new Blob([csv],{type:'text/csv'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download='metadata.csv';a.click();
  URL.revokeObjectURL(url);
});
