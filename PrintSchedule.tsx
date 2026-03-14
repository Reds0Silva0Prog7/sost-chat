import React from 'react';
import { AppState, DayOfWeek, LessonSlot, SiteMedia } from './types';
import { LESSON_SLOTS, DAYS } from './constants';

interface PrintScheduleProps {
  state: AppState;
  selectedDay: DayOfWeek;
  activeLevel: 'Fundamental' | 'Medio';
  media: SiteMedia;
}

// Gera o HTML de impressão diretamente (sem dependência de React no popup)
export function generatePrintHTML(props: PrintScheduleProps): string {
  const { state, selectedDay, activeLevel, media } = props;
  
  const visibleSlots = activeLevel === 'Fundamental' 
    ? (state.lessonSlots || LESSON_SLOTS)
    : (state.lessonSlots || LESSON_SLOTS).slice(0, 6);

  const levelLabel = activeLevel === 'Fundamental' ? 'Ensino Fundamental' : 'Ensino Médio';
  
  // Gerar linhas da tabela
  let tableRows = '';
  
  visibleSlots.forEach((slot: LessonSlot) => {
    const cells = state.rooms.map(room => {
      const entry = state.schedule.find(s => 
        s.day === selectedDay && s.slot === slot.id && s.roomId === room.id
      );
      
      const className = entry ? state.classes.find(c => c.id === entry.classId)?.name : '';
      const subjectName = entry ? state.subjects.find(s => s.id === entry.subjectId)?.name : '';
      
      if (entry) {
        return `
          <td class="schedule-cell has-entry">
            <div class="entry-content">
              <span class="class-name">${className}</span>
              <span class="subject-name">${subjectName}</span>
            </div>
          </td>
        `;
      } else {
        return `
          <td class="schedule-cell empty">
            <div class="empty-content">-</div>
          </td>
        `;
      }
    }).join('');

    const isInterval = slot.isIntervalAfter;
    
    if (isInterval) {
      tableRows += `
        <tr class="interval-row">
          <td colspan="${state.rooms.length + 1}" class="interval-cell">
            <span class="interval-label">INTERVALO</span>
          </td>
        </tr>
      `;
    }

    tableRows += `
      <tr class="schedule-row">
        <td class="time-cell">
          <span class="lesson-number">${slot.id}º</span>
          <span class="lesson-time">${slot.time}</span>
        </td>
        ${cells}
      </tr>
    `;
  });

  // Gerar cabeçalhos das salas
  const roomHeaders = state.rooms.map(room => 
    `<th class="room-header">${room.name}</th>`
  ).join('');

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Quadro de Horários - ${media.schoolName}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    @page {
      size: A4 landscape;
      margin: 0.5cm;
    }

    @media print {
      body {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }

    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: white;
      color: #1a1a2e;
      padding: 20px;
      font-size: 11px;
      line-height: 1.4;
    }

    .print-container {
      max-width: 100%;
      margin: 0 auto;
    }

    /* Cabeçalho */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 15px;
      border-bottom: 2px solid #0891b2;
      margin-bottom: 20px;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .logo {
      width: 70px;
      height: 70px;
      background: linear-gradient(135deg, #0891b2, #4f46e5);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 24px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    
    .logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .school-info h1 {
      font-size: 18px;
      color: #1a1a2e;
      margin-bottom: 2px;
    }

    .school-info p {
      font-size: 11px;
      color: #64748b;
    }

    .header-right {
      text-align: right;
    }

    .print-meta {
      background: #f8fafc;
      padding: 12px 16px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
    }

    .print-meta p {
      margin: 2px 0;
      font-size: 10px;
      color: #475569;
    }

    .print-meta strong {
      color: #1e293b;
    }

    .day-highlight {
      font-size: 14px !important;
      font-weight: 800 !important;
      color: #0891b2 !important;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* Título do dia em destaque no topo */
    .print-day-title {
      text-align: center;
      margin-bottom: 20px;
      padding: 12px 24px;
      background: linear-gradient(135deg, #0891b2 0%, #0e7490 100%);
      border-radius: 8px;
      display: inline-block;
      width: 100%;
    }

    .print-day-title h2 {
      font-size: 28px;
      font-weight: 800;
      color: white;
      text-transform: uppercase;
      letter-spacing: 3px;
      margin: 0;
      text-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }

    /* Centraliza o cabeçalho do dia */
    .day-title-container {
      text-align: center;
      width: 100%;
    }

    /* Título da página */
    .page-title {
      text-align: center;
      margin-bottom: 20px;
    }

    .page-title h2 {
      font-size: 16px;
      color: #1e293b;
      text-transform: uppercase;
      letter-spacing: 2px;
    }

    /* Tabela */
    .schedule-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #cbd5e1;
    }

    .schedule-table th {
      background: #1e293b;
      color: white;
      padding: 10px 8px;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 0.5px;
      text-align: center;
      border: 1px solid #334155;
    }

    .schedule-table th:first-child {
      width: 80px;
      background: #0f172a;
    }

    .time-cell {
      background: #f1f5f9;
      padding: 12px 8px;
      text-align: center;
      border: 1px solid #cbd5e1;
      vertical-align: middle;
    }

    .lesson-number {
      display: block;
      font-size: 16px;
      font-weight: bold;
      color: #1e293b;
    }

    .lesson-time {
      display: block;
      font-size: 9px;
      color: #64748b;
      margin-top: 2px;
    }

    .schedule-cell {
      border: 1px solid #cbd5e1;
      padding: 6px;
      min-height: 45px;
      vertical-align: middle;
      text-align: center;
    }

    .schedule-cell.has-entry {
      background: #f0fdfa;
    }

    .schedule-cell.empty {
      background: #fafafa;
    }

    .entry-content {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .class-name {
      font-weight: 600;
      font-size: 10px;
      color: #0f766e;
    }

    .subject-name {
      font-size: 9px;
      color: #64748b;
    }

    .empty-content {
      color: #cbd5e1;
      font-size: 12px;
    }

    .interval-row .interval-cell {
      background: #e0f2fe;
      padding: 8px;
      text-align: center;
      border: 1px solid #cbd5e1;
    }

    .interval-label {
      font-size: 10px;
      font-weight: bold;
      color: #0369a1;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    /* Rodapé */
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 9px;
      color: #64748b;
    }

    .footer-left {
      text-align: left;
    }

    .footer-right {
      text-align: right;
    }

    .system-info {
      font-size: 8px;
      color: #94a3b8;
    }

    /* Controles de impressão (ocultos na impressão) */
    .print-controls {
      position: fixed;
      top: 20px;
      right: 20px;
      display: flex;
      gap: 10px;
      z-index: 1000;
    }

    .print-btn {
      background: #0891b2;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(8, 145, 178, 0.3);
      transition: all 0.2s;
    }

    .print-btn:hover {
      background: #0e7490;
      transform: translateY(-2px);
    }

    .close-btn {
      background: #64748b;
      color: white;
      border: none;
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(100, 116, 139, 0.3);
      transition: all 0.2s;
    }

    .close-btn:hover {
      background: #475569;
      transform: translateY(-2px);
    }

    @media print {
      .print-controls {
        display: none !important;
      }
      body {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="print-controls">
    <button class="print-btn" onclick="window.print()">
      🖨️ Imprimir
    </button>
    <button class="close-btn" onclick="window.close()">
      ✕ Fechar
    </button>
  </div>

  <div class="print-container">
    <!-- Título do dia em destaque no topo -->
    <div class="day-title-container">
      <div class="print-day-title">
        <h2>${selectedDay}</h2>
      </div>
    </div>

    <header class="header">
      <div class="header-left">
        <div class="logo">
          ${media.logoBase64 ? `<img src="${media.logoBase64}" style="width:100%;height:100%;object-fit:contain;border-radius:8px;">` : 'SOST'}
        </div>
        <div class="school-info">
          <h1>${media.schoolName}</h1>
          <p>${media.schoolSubtitle}</p>
        </div>
      </div>
      <div class="header-right">
        <div class="print-meta">
          <p><strong>Nível:</strong> ${levelLabel}</p>
          <p class="day-highlight"><strong>Dia:</strong> ${selectedDay}</p>
          <p><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
        </div>
      </div>
    </header>

    <div class="page-title">
      <h2>Quadro de Horários</h2>
    </div>

    <table class="schedule-table">
      <thead>
        <tr>
          <th>Aula</th>
          ${roomHeaders}
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>

    <footer class="footer">
      <div class="footer-left">
        <p>${media.copyright}</p>
      </div>
      <div class="footer-right">
        <p class="system-info">Gerado pelo Sistema SOST em ${new Date().toLocaleString('pt-BR')}</p>
      </div>
    </footer>
  </div>
</body>
</html>
  `;
}

// Função para abrir a janela de impressão
export function openPrintWindow(props: PrintScheduleProps): void {
  const printHTML = generatePrintHTML(props);
  
  // Criar uma nova janela com o conteúdo de impressão
  const printWindow = window.open('', '_blank', 'width=1200,height=800');
  
  if (printWindow) {
    printWindow.document.write(printHTML);
    printWindow.document.close();
  } else {
    alert('Por favor, permita popups para imprimir o cronograma.');
  }
}
