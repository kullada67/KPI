const DEFAULT_DATA = {
  meta: {
    company: "บริษัท ณฐาภพ จำกัด",
    documentCode: "FR-QMR-014",
    department: "Marketing",
    owner: "Nisarat Kantawong",
    month: "พฤศจิกายน 2569",
    year: 2569,
    target: 95
  },
  aspects: [
    "ด้านคุณภาพสินค้า",
    "ด้านการส่งมอบตรงเวลา",
    "ด้านการบริการและประสานงาน",
    "ด้านความถูกต้องของเอกสาร/ชิ้นงาน",
    "ด้านการแก้ไขปัญหาและติดตามผล"
  ],
  customers: [
    {
      id: "SKC",
      name: "SKC",
      officialTotal: 95,
      scores: [96, 96, 97, 90, 96],
      note: "พบประเด็นการจัดชิ้นงานผิดรุ่น W9517-5731-2 SKI (LH) RZ180 (ดำเนินการแก้ไขและจัดทำ WI แล้ว)"
    },
    {
      id: "YIT",
      name: "YIT",
      officialTotal: 97,
      scores: [98, 97, 98, 96, 96],
      note: "คะแนนสูงสุดประจำเดือน ผ่านเกณฑ์ดีมากทุกด้าน"
    },
    {
      id: "VDP",
      name: "VDP",
      officialTotal: 95,
      scores: [95, 94, 96, 95, 95],
      note: "ผ่านเกณฑ์เป้าหมาย 95 คะแนน คงมาตรฐานการส่งมอบและบริการ"
    }
  ],
  monthlyTrend: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    target: [95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95],
    results: [97, 98, 99, 95, 95, 94, 91, 96, 97, 93, 96, null]
  },
  capa: {
    cause: "SKC มีการจัดชิ้นงานผิดรุ่น ของชิ้นงาน W9517-5731-2 SKI (LH) RZ180",
    correction: "เน้นย้ำการตรวจสอบชิ้นงานให้ตรงตามแผนอย่างถี่ถ้วนและถูกต้อง",
    prevention: "จัดทำ WI ให้พนักงานตรวจสอบและทำตามขั้นตอน"
  }
};

let state = JSON.parse(localStorage.getItem('ntp_kpi_nov2569')) || structuredClone(DEFAULT_DATA);
let compareChartInstance = null;
let trendChartInstance = null;
let currentChartType = 'bar';

function getGrade(score) {
  if (score >= 95) return { label: 'ดีมาก (ผ่านเกณฑ์)', cls: 'badge-excellent', color: '#16a34a' };
  if (score >= 85) return { label: 'ดี', cls: 'badge-good', color: '#2563eb' };
  if (score >= 80) return { label: 'ปานกลาง', cls: 'badge-fair', color: '#d97706' };
  return { label: 'ต้องปรับปรุง', cls: 'badge-poor', color: '#dc2626' };
}

function avg(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function renderAll() {
  renderKPIs();
  renderCustomerCards();
  renderMatrixTable();
  renderCompareChart();
  renderTrendChart();
  renderCAPA();
}

function renderKPIs() {
  const custAvgs = state.customers.map(c => ({ name: c.name, val: avg(c.scores) }));
  const novAvg = avg(custAvgs.map(c => c.val));
  const best = custAvgs.reduce((a, b) => (b.val > a.val ? b : a), custAvgs[0]);
  const validMonths = state.monthlyTrend.results.filter(v => v !== null);
  const ytdAvg = avg(validMonths);
  const passedMonths = validMonths.filter(v => v >= state.meta.target).length;

  document.getElementById('kpi-nov-avg').textContent = novAvg.toFixed(2) + '%';
  document.getElementById('kpi-nov-status').textContent = novAvg >= state.meta.target ? 'ผ่านเกณฑ์เป้าหมาย (> 95%)' : 'ต่ำกว่าเกณฑ์เป้าหมาย';
  document.getElementById('kpi-ytd-avg').textContent = ytdAvg.toFixed(2) + '%';
  document.getElementById('kpi-ytd-sub').textContent = `ผ่านเกณฑ์ ${passedMonths}/${validMonths.length} เดือน (ม.ค.–พ.ย.)`;
  document.getElementById('kpi-best-cust').textContent = `${best.name} (${best.val.toFixed(1)})`;
  document.getElementById('kpi-capa-count').textContent = '1 รายการ (SKC)';
}

function renderCustomerCards() {
  const container = document.getElementById('customer-cards');
  container.innerHTML = '';

  state.customers.forEach(cust => {
    const mean = avg(cust.scores);
    const grade = getGrade(mean);
    const card = document.createElement('div');
    card.className = 'card';

    let rowsHtml = '';
    state.aspects.forEach((aspect, idx) => {
      const sc = cust.scores[idx] ?? 0;
      const g = getGrade(sc);
      rowsHtml += `
        <div class="aspect-row">
          <div class="aspect-top">
            <span>${aspect}</span>
            <span><strong>${sc}</strong> <span class="badge ${g.cls}">${g.label}</span></span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(sc, 100)}%; background:${g.color};"></div>
          </div>
        </div>
      `;
    });

    card.innerHTML = `
      <div class="customer-header">
        <div>
          <div class="customer-name">ลูกค้า: ${cust.name}</div>
          <span class="badge ${grade.cls}" style="margin-top:4px;">ภาพรวม: ${grade.label}</span>
        </div>
        <div class="customer-score">${mean.toFixed(1)}<span style="font-size:0.85rem;color:#64748b;">/100</span></div>
      </div>
      ${rowsHtml}
      <div class="customer-note"><strong>หมายเหตุ:</strong> ${cust.note || '-'}</div>
    `;
    container.appendChild(card);
  });
}

function renderMatrixTable() {
  const tbody = document.getElementById('matrix-body');
  tbody.innerHTML = '';

  state.aspects.forEach((aspect, idx) => {
    const tr = document.createElement('tr');
    const rowScores = state.customers.map(c => c.scores[idx] ?? 0);
    const rowAvg = avg(rowScores);
    const gAvg = getGrade(rowAvg);

    let cells = `<td><strong>${aspect}</strong></td>`;
    rowScores.forEach(sc => {
      const g = getGrade(sc);
      cells += `<td class="center"><strong>${sc}</strong><br><span class="badge ${g.cls}">${g.label}</span></td>`;
    });
    cells += `<td class="center"><strong>${rowAvg.toFixed(1)}</strong><br><span class="badge ${gAvg.cls}">${gAvg.label}</span></td>`;
    tr.innerHTML = cells;
    tbody.appendChild(tr);
  });
}

function renderCompareChart() {
  const ctx = document.getElementById('compareChart').getContext('2d');
  if (compareChartInstance) compareChartInstance.destroy();

  const colors = [
    { border: '#0f2942', bg: 'rgba(15, 41, 66, 0.72)' },
    { border: '#2563eb', bg: 'rgba(37, 99, 235, 0.72)' },
    { border: '#0d9488', bg: 'rgba(13, 148, 136, 0.72)' }
  ];

  const datasets = state.customers.map((c, i) => ({
    label: c.name,
    data: c.scores,
    backgroundColor: currentChartType === 'radar' ? colors[i % 3].bg.replace('0.72', '0.18') : colors[i % 3].bg,
    borderColor: colors[i % 3].border,
    borderWidth: 2,
    borderRadius: currentChartType === 'bar' ? 5 : 0
  }));

  compareChartInstance = new Chart(ctx, {
    type: currentChartType,
    data: { labels: state.aspects, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: currentChartType === 'bar'
        ? { y: { min: 70, max: 100, title: { display: true, text: 'คะแนน' } } }
        : { r: { min: 70, max: 100 } },
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function renderTrendChart() {
  const ctx = document.getElementById('trendChart').getContext('2d');
  if (trendChartInstance) trendChartInstance.destroy();

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.monthlyTrend.labels,
      datasets: [
        {
          label: 'ผลการประเมินจริง (%)',
          data: state.monthlyTrend.results,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.12)',
          fill: true,
          tension: 0.25,
          pointRadius: 5,
          pointBackgroundColor: state.monthlyTrend.results.map(v => v === null ? '#94a3b8' : (v >= 95 ? '#16a34a' : '#dc2626'))
        },
        {
          label: 'เป้าหมาย (Target 95%)',
          data: state.monthlyTrend.target,
          borderColor: '#dc2626',
          borderDash: [6, 6],
          borderWidth: 2,
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { min: 85, max: 100 } },
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function renderCAPA() {
  document.getElementById('capa-cause').textContent = state.capa.cause;
  document.getElementById('capa-correction').textContent = state.capa.correction;
  document.getElementById('capa-prevention').textContent = state.capa.prevention;
}

function toggleChartType(type) {
  currentChartType = type;
  renderCompareChart();
}

function openEditModal() {
  const tbody = document.getElementById('edit-tbody');
  tbody.innerHTML = '';
  state.aspects.forEach((aspect, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" class="edit-aspect" value="${aspect}"></td>
      <td><input type="number" min="0" max="100" class="edit-skc" value="${state.customers[0].scores[idx]}"></td>
      <td><input type="number" min="0" max="100" class="edit-yit" value="${state.customers[1].scores[idx]}"></td>
      <td><input type="number" min="0" max="100" class="edit-vdp" value="${state.customers[2].scores[idx]}"></td>
    `;
    tbody.appendChild(tr);
  });
  document.getElementById('editModal').classList.add('open');
}

function closeEditModal() {
  document.getElementById('editModal').classList.remove('open');
}

function saveEdits() {
  const aspectInputs = [...document.querySelectorAll('.edit-aspect')];
  const skcInputs = [...document.querySelectorAll('.edit-skc')];
  const yitInputs = [...document.querySelectorAll('.edit-yit')];
  const vdpInputs = [...document.querySelectorAll('.edit-vdp')];

  state.aspects = aspectInputs.map(el => el.value.trim() || 'ด้านประเมิน');
  state.customers[0].scores = skcInputs.map(el => Number(el.value) || 0);
  state.customers[1].scores = yitInputs.map(el => Number(el.value) || 0);
  state.customers[2].scores = vdpInputs.map(el => Number(el.value) || 0);

  localStorage.setItem('ntp_kpi_nov2569', JSON.stringify(state));
  closeEditModal();
  renderAll();
}

function resetData() {
  if (confirm('รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นจากไฟล์ Excel ต้นฉบับ?')) {
    state = structuredClone(DEFAULT_DATA);
    localStorage.removeItem('ntp_kpi_nov2569');
    renderAll();
  }
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'kpi_nov2569_updated.json';
  a.click();
}

document.addEventListener('DOMContentLoaded', renderAll);