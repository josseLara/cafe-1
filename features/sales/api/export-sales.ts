// features/sales/api/export-sales.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findManySales } from '../data-access/sales.repository';
import * as XLSX from 'xlsx-js-style';

export async function handleExportSales(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No tienes permisos para realizar esta acción' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const status = searchParams.get('status') || undefined;
    const paymentMethod = searchParams.get('paymentMethod') || undefined;

    const sales = await findManySales({ startDate, endDate, status, paymentMethod });

    // Calcular estadísticas
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const completedSales = sales.filter(s => s.status === 'COMPLETED').length;
    const completedRevenue = sales.filter(s => s.status === 'COMPLETED').reduce((sum, sale) => sum + sale.total, 0);
    const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
    const paymentMethodsCount = getPaymentMethodsCount(sales);
    const totalItemsSold = sales.reduce((sum, sale) => sum + sale.items.reduce((s, item) => s + item.quantity, 0), 0);

    // Preparar datos para Excel
    const excelData = sales.map((sale, index) => ({
      '#': index + 1,
      'ID': sale.id,
      'Nº Mesa': sale.tableNumber || '-',
      'Mozo': sale.waiterName || '-',
      'Cliente': sale.customerName || '-',
      'Subtotal': sale.subtotal,
      'IVA (21%)': sale.tax,
      'Total': sale.total,
      'Método de Pago': getPaymentMethodLabel(sale.paymentMethod),
      'Estado': getStatusLabel(sale.status),
      'Productos': sale.items.map(item => `${item.quantity}x ${item.product.name}`).join(', '),
      'Notas': sale.notes || '-',
      'Fecha': new Date(sale.createdAt).toLocaleString('es-AR'),
    }));

    const workbook = XLSX.utils.book_new();

    // ==================== HOJA DE VENTAS ====================
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    worksheet['!cols'] = [
      { wch: 6 },   // #
      { wch: 28 },  // ID
      { wch: 10 },  // Nº Mesa
      { wch: 20 },  // Mozo
      { wch: 25 },  // Cliente
      { wch: 14 },  // Subtotal
      { wch: 12 },  // IVA
      { wch: 14 },  // Total
      { wch: 18 },  // Método de Pago
      { wch: 14 },  // Estado
      { wch: 60 },  // Productos
      { wch: 30 },  // Notas
      { wch: 22 },  // Fecha
    ];

    const headerColors = {
      bg: '1E3A8A',      // Azul oscuro corporativo
      text: 'FFFFFF',    // Blanco
      border: '1D4ED8'   // Azul brillante
    };

    const rowColors = {
      even: 'F8FAFC',
      odd: 'FFFFFF'
    };

    // Estilos cabecera
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:M1');
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!worksheet[address]) continue;
      worksheet[address].s = {
        font: { bold: true, color: { rgb: headerColors.text }, sz: 11, name: "Calibri" },
        fill: { fgColor: { rgb: headerColors.bg }, patternType: "solid" },
        alignment: { horizontal: "center", vertical: "center" },
        border: {
          top: { style: "medium", color: { rgb: headerColors.border } },
          bottom: { style: "medium", color: { rgb: headerColors.border } },
          left: { style: "thin", color: { rgb: headerColors.border } },
          right: { style: "thin", color: { rgb: headerColors.border } }
        }
      };
    }

    // Estilos datos
    for (let R = 1; R <= excelData.length; R++) {
      const isEvenRow = R % 2 === 0;
      const rowBgColor = isEvenRow ? rowColors.even : rowColors.odd;
      
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const address = XLSX.utils.encode_cell({ r: R, c: C });
        if (!worksheet[address]) continue;
        
        const cellStyle: any = {
          font: { sz: 10, name: "Calibri" },
          alignment: { vertical: "center" },
          fill: { fgColor: { rgb: rowBgColor }, patternType: "solid" },
          border: {
            top: { style: "thin", color: { rgb: "E2E8F0" } },
            bottom: { style: "thin", color: { rgb: "E2E8F0" } },
            left: { style: "thin", color: { rgb: "E2E8F0" } },
            right: { style: "thin", color: { rgb: "E2E8F0" } }
          }
        };
        
        if (C === 0 || C === 2 || C === 8 || C === 9) { // #, Mesa, Método, Estado
          cellStyle.alignment = { horizontal: "center", vertical: "center" };
          
          // Estado con colores específicos
          if (C === 9) {
            const value = worksheet[address].v;
            if (value === 'Completado') {
              cellStyle.font = { sz: 10, name: "Calibri", color: { rgb: "16A34A" }, bold: true };
            } else if (value === 'Cancelado') {
              cellStyle.font = { sz: 10, name: "Calibri", color: { rgb: "DC2626" } };
            } else if (value === 'Pendiente') {
              cellStyle.font = { sz: 10, name: "Calibri", color: { rgb: "D97706" } };
            }
          }
        } else if (C === 5 || C === 6 || C === 7) { // Subtotal, IVA, Total
          cellStyle.alignment = { horizontal: "right", vertical: "center" };
          cellStyle.font = { sz: 10, name: "Calibri", color: { rgb: "0F172A" }, bold: true };
        } else if (C === 1) { // ID
          cellStyle.font = { sz: 9, name: "Consolas", color: { rgb: "64748B" } };
        }
        
        worksheet[address].s = cellStyle;
      }
    }

    XLSX.utils.book_append_sheet(workbook, worksheet, '💰 Ventas');

    // ==================== HOJA DE ESTADÍSTICAS ====================
    const statsData = [
      { '📊 INDICADOR': 'RESUMEN DE VENTAS', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Total de Ventas', 'VALOR': totalSales, '📈 PORCENTAJE / ESTADO': '100%' },
      { '📊 INDICADOR': 'Ventas Completadas', 'VALOR': completedSales, '📈 PORCENTAJE / ESTADO': `${((completedSales / totalSales) * 100).toFixed(1)}%` },
      { '📊 INDICADOR': 'Ingreso Total', 'VALOR': `$${totalRevenue.toLocaleString('es-AR')}`, '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Ingreso por Ventas Completadas', 'VALOR': `$${completedRevenue.toLocaleString('es-AR')}`, '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Ticket Promedio', 'VALOR': `$${Math.round(averageTicket).toLocaleString('es-AR')}`, '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Total de Productos Vendidos', 'VALOR': totalItemsSold, '📈 PORCENTAJE / ESTADO': 'unidades' },
      { '📊 INDICADOR': '', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '💳 MÉTODOS DE PAGO', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
    ];

    for (const [method, count] of Object.entries(paymentMethodsCount)) {
      statsData.push({
        '📊 INDICADOR': `  • ${method}`,
        'VALOR': `${count} ventas`,
        '📈 PORCENTAJE / ESTADO': `${((count / totalSales) * 100).toFixed(1)}%`
      });
    }

    statsData.push(
      { '📊 INDICADOR': '', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '🔍 FILTROS APLICADOS', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Fecha de Exportación', 'VALOR': new Date().toLocaleString('es-AR'), '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Rango de Fechas', 'VALOR': startDate && endDate ? `${startDate} - ${endDate}` : 'Todas', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Filtro Estado', 'VALOR': status || 'Todos', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Filtro Método de Pago', 'VALOR': paymentMethod || 'Todos', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '👤 RESPONSABLE', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Exportado por', 'VALOR': authUser.email, '📈 PORCENTAJE / ESTADO': authUser.role === 'ADMIN' ? 'Administrador' : 'Usuario' },
    );

    const statsWorksheet = XLSX.utils.json_to_sheet(statsData);
    statsWorksheet['!cols'] = [{ wch: 35 }, { wch: 30 }, { wch: 30 }];

    const statsRange = XLSX.utils.decode_range(statsWorksheet['!ref'] || 'A1:C30');
    
    for (let R = 0; R <= statsRange.e.r; R++) {
      for (let C = 0; C <= statsRange.e.c; C++) {
        const address = XLSX.utils.encode_cell({ r: R, c: C });
        if (!statsWorksheet[address]) continue;
        
        const value = statsWorksheet[address].v;
        
        if (value && typeof value === 'string' && (value.includes('📊') || value.includes('💳') || value.includes('🔍') || value.includes('👤'))) {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 12, name: "Calibri", color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "065F46" }, patternType: "solid" },
            alignment: { horizontal: "left", vertical: "center" }
          };
        } else if (R > 0 && C === 0 && value && !value.includes('📊') && !value.includes('💳') && !value.includes('🔍') && !value.includes('👤')) {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri" },
            fill: { fgColor: { rgb: "F1F5F9" }, patternType: "solid" }
          };
        } else if (C === 1 && typeof value === 'number') {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "1E3A8A" } },
            alignment: { horizontal: "right", vertical: "center" }
          };
        } else if (C === 1 && value && typeof value === 'string' && value.includes('$')) {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "16A34A" } },
            alignment: { horizontal: "right", vertical: "center" }
          };
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, statsWorksheet, '📊 Estadísticas');

    // ==================== HOJA DE RESUMEN ====================
    const summaryData = [
      { 'INFORME': '🏆 Puerta del Sol - Reporte de Ventas', 'DETALLE': new Date().toLocaleString('es-AR'), '': '' },
      { 'INFORME': '', 'DETALLE': '', '': '' },
      { 'INFORME': '📈 RESUMEN GENERAL', 'DETALLE': '', '': '' },
      { 'INFORME': 'Total de Ventas', 'DETALLE': totalSales, '': '' },
      { 'INFORME': 'Ventas Completadas', 'DETALLE': completedSales, '': '' },
      { 'INFORME': 'Tasa de Completitud', 'DETALLE': `${((completedSales / totalSales) * 100).toFixed(1)}%`, '': '' },
      { 'INFORME': '', 'DETALLE': '', '': '' },
      { 'INFORME': '💰 VALORES ECONÓMICOS', 'DETALLE': '', '': '' },
      { 'INFORME': 'Ingreso Total', 'DETALLE': `$${totalRevenue.toLocaleString('es-AR')}`, '': '' },
      { 'INFORME': 'Ingreso de Ventas Completadas', 'DETALLE': `$${completedRevenue.toLocaleString('es-AR')}`, '': '' },
      { 'INFORME': 'Ticket Promedio', 'DETALLE': `$${Math.round(averageTicket).toLocaleString('es-AR')}`, '': '' },
      { 'INFORME': '', 'DETALLE': '', '': '' },
      { 'INFORME': '👤 INFORMACIÓN DEL REPORTE', 'DETALLE': '', '': '' },
      { 'INFORME': 'Reporte generado por', 'DETALLE': authUser.email, '': '' },
      { 'INFORME': 'Rol', 'DETALLE': authUser.role === 'ADMIN' ? 'Administrador' : 'Usuario', '': '' },
      { 'INFORME': 'Fecha de generación', 'DETALLE': new Date().toLocaleString('es-AR'), '': '' },
    ];

    const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);
    summaryWorksheet['!cols'] = [{ wch: 35 }, { wch: 35 }, { wch: 10 }];
    
    const summaryRange = XLSX.utils.decode_range(summaryWorksheet['!ref'] || 'A1:C20');
    
    for (let R = 0; R <= summaryRange.e.r; R++) {
      for (let C = 0; C <= summaryRange.e.c; C++) {
        const address = XLSX.utils.encode_cell({ r: R, c: C });
        if (!summaryWorksheet[address]) continue;
        
        const value = summaryWorksheet[address].v;
        
        if (R === 0 && C === 0) {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 16, name: "Calibri", color: { rgb: "1E3A8A" } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        } else if (value && typeof value === 'string' && (value.includes('📈') || value.includes('💰') || value.includes('👤'))) {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 12, name: "Calibri", color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "1E3A8A" }, patternType: "solid" },
            alignment: { horizontal: "left", vertical: "center" }
          };
        } else if (C === 0 && value && typeof value === 'string' && !value.includes('🏆') && !value.includes('📈') && !value.includes('💰') && !value.includes('👤')) {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri" },
            fill: { fgColor: { rgb: "F8FAFC" }, patternType: "solid" }
          };
        } else if (C === 1 && typeof value === 'number') {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "0F172A" } },
            alignment: { horizontal: "right", vertical: "center" }
          };
        } else if (C === 1 && value && typeof value === 'string' && value.includes('$')) {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "16A34A" } },
            alignment: { horizontal: "right", vertical: "center" }
          };
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, '📄 Resumen');

    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    const fileName = `ventas_${formatDate(new Date())}.xlsx`;

    return new NextResponse(excelBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error('Error al exportar ventas:', error);
    return NextResponse.json(
      { error: 'Error al exportar ventas' },
      { status: 500 }
    );
  }
}

function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    CASH: '💵 Efectivo',
    CARD: '💳 Tarjeta',
    QR: '📱 QR',
    TRANSFER: '🏦 Transferencia'
  };
  return labels[method] || method;
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    COMPLETED: '✅ Completado',
    PENDING: '⏳ Pendiente',
    CANCELLED: '❌ Cancelado',
    REFUNDED: '🔄 Reembolsado'
  };
  return labels[status] || status;
}

function getPaymentMethodsCount(sales: any[]): Record<string, number> {
  const counts: Record<string, number> = {};
  sales.forEach(sale => {
    const label = getPaymentMethodLabel(sale.paymentMethod);
    counts[label] = (counts[label] || 0) + 1;
  });
  return counts;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}