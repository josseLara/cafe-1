// features/products/api/export-products.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findManyProducts } from '../data-access/products.repository';
// IMPORTANTE: Cambiamos a xlsx-js-style para que procese los objetos ".s" de estilos
import * as XLSX from 'xlsx-js-style';

export async function handleExportProducts(request: NextRequest) {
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
    const category = searchParams.get('category') || undefined;
    const published = searchParams.get('published') === 'true' ? true : undefined;
    const search = searchParams.get('search') || undefined;

    const products = await findManyProducts({ category, published, search });

    // Preparar datos para Excel
    const excelData = products.map((product, index) => ({
      '#': index + 1,
      'ID': product.id,
      'Nombre': product.name,
      'Descripción': product.description,
      'Precio (ARS)': product.price,
      'Categoría': getCategoryLabel(product.category),
      'Stock': product.stock,
      'Controla Stock': product.trackStock ? 'Sí' : 'No',
      'Publicado': product.published ? 'Sí' : 'No',
      'Destacado': product.featured ? 'Sí' : 'No',
      'URL Imagen': product.image,
      'Creado': new Date(product.createdAt).toLocaleString('es-AR'),
      'Actualizado': new Date(product.updatedAt).toLocaleString('es-AR'),
    }));

    // Calcular estadísticas
    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
    const publishedCount = products.filter(p => p.published).length;
    const featuredCount = products.filter(p => p.featured).length;
    const outOfStockCount = products.filter(p => p.trackStock && p.stock === 0).length;
    const lowStockCount = products.filter(p => p.trackStock && p.stock > 0 && p.stock <= 5).length;
    const categoriesCount = getCategoriesCount(products);
    const totalStock = products.reduce((sum, p) => sum + (p.trackStock ? p.stock : 0), 0);

    const workbook = XLSX.utils.book_new();

    // ==================== HOJA DE PRODUCTOS ====================
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    // Configurar anchos de columna
    worksheet['!cols'] = [
      { wch: 6 },   // #
      { wch: 28 },  // ID
      { wch: 32 },  // Nombre
      { wch: 45 },  // Descripción
      { wch: 14 },  // Precio
      { wch: 16 },  // Categoría
      { wch: 10 },  // Stock
      { wch: 16 },  // Controla Stock
      { wch: 12 },  // Publicado
      { wch: 12 },  // Destacado
      { wch: 55 },  // URL Imagen
      { wch: 22 },  // Creado
      { wch: 22 },  // Actualizado
    ];

    // NUEVA PALETA: Azul Profundo y Verde Bosque para un look premium
    const headerColors = {
      bg: '1E3A8A',      // Azul oscuro corporativo
      text: 'FFFFFF',    // Blanco
      border: '1D4ED8'   // Azul brillante para líneas divisoras
    };

    // Colores para filas alternadas (Cebrado sutil)
    const rowColors = {
      even: 'F8FAFC',    // Gris pizarra muy tenue
      odd: 'FFFFFF'      // Blanco puro
    };

    // Aplicar estilos a la cabecera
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

    // Aplicar estilos a las celdas de datos con colores alternados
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
        
        // Alineación específica por columna
        if (C === 0 || C === 6) { // # y Stock
          cellStyle.alignment = { horizontal: "center", vertical: "center" };
        } else if (C === 4) { // Precio
          cellStyle.alignment = { horizontal: "right", vertical: "center" };
          cellStyle.font = { sz: 10, name: "Calibri", color: { rgb: "0F172A" }, bold: true }; // Texto oscuro limpio
        } else if (C === 7 || C === 8 || C === 9) { // Booleanos
          cellStyle.alignment = { horizontal: "center", vertical: "center" };
          const value = worksheet[address].v;
          if (value === 'Sí') {
            cellStyle.font = { sz: 10, name: "Calibri", color: { rgb: "16A34A" }, bold: true };
          } else if (value === 'No') {
            cellStyle.font = { sz: 10, name: "Calibri", color: { rgb: "DC2626" } };
          }
        } else if (C === 1) { // ID
          cellStyle.font = { sz: 9, name: "Consolas", color: { rgb: "64748B" } };
          cellStyle.alignment = { horizontal: "left", vertical: "center" };
        } else {
          cellStyle.alignment = { vertical: "center" };
        }
        
        worksheet[address].s = cellStyle;
      }
    }

    XLSX.utils.book_append_sheet(workbook, worksheet, '📋 Productos');

    // ==================== HOJA DE ESTADÍSTICAS ====================
    const statsData = [
      { '📊 INDICADOR': 'TOTALES', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Total de Productos', 'VALOR': totalProducts, '📈 PORCENTAJE / ESTADO': '100%' },
      { '📊 INDICADOR': 'Productos Publicados', 'VALOR': publishedCount, '📈 PORCENTAJE / ESTADO': `${((publishedCount / totalProducts) * 100).toFixed(1)}%` },
      { '📊 INDICADOR': 'Productos Destacados', 'VALOR': featuredCount, '📈 PORCENTAJE / ESTADO': `${((featuredCount / totalProducts) * 100).toFixed(1)}%` },
      { '📊 INDICADOR': '', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '⚠️ STOCK', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Productos sin Stock', 'VALOR': outOfStockCount, '📈 PORCENTAJE / ESTADO': outOfStockCount > 0 ? '⚠️ Requiere atención' : '✅ Stock OK' },
      { '📊 INDICADOR': 'Productos con bajo stock (≤5)', 'VALOR': lowStockCount, '📈 PORCENTAJE / ESTADO': lowStockCount > 0 ? '⚠️ Revisar inventario' : '✅ Stock saludable' },
      { '📊 INDICADOR': 'Unidades en inventario', 'VALOR': totalStock, '📈 PORCENTAJE / ESTADO': 'Total de productos físicos' },
      { '📊 INDICADOR': 'Valor Total del Inventario', 'VALOR': `$${totalValue.toLocaleString('es-AR')}`, '📈 PORCENTAJE / ESTADO': 'Valor estimado en ARS' },
      { '📊 INDICADOR': '', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '📁 POR CATEGORÍA', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
    ];

    for (const [cat, count] of Object.entries(categoriesCount)) {
      statsData.push({
        '📊 INDICADOR': `  • ${cat}`,
        'VALOR': `${count} productos`,
        '📈 PORCENTAJE / ESTADO': `${((count / totalProducts) * 100).toFixed(1)}% del total`
      });
    }

    statsData.push(
      { '📊 INDICADOR': '', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '🔍 FILTROS APLICADOS', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Fecha de Exportación', 'VALOR': new Date().toLocaleString('es-AR'), '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Filtro Categoría', 'VALOR': category || 'Todas', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Filtro Publicado', 'VALOR': published === undefined ? 'Todos' : (published ? 'Solo Publicados' : 'Solo Borradores'), '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Filtro Búsqueda', 'VALOR': search || 'Sin filtro', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': '👤 RESPONSABLE', 'VALOR': '', '📈 PORCENTAJE / ESTADO': '' },
      { '📊 INDICADOR': 'Exportado por', 'VALOR': authUser.email, '📈 PORCENTAJE / ESTADO': authUser.role === 'ADMIN' ? 'Administrador' : 'Usuario' },
      { '📊 INDICADOR': 'IP / Sesión', 'VALOR': request.headers.get('x-forwarded-for') || 'No disponible', '📈 PORCENTAJE / ESTADO': '' },
    );

    const statsWorksheet = XLSX.utils.json_to_sheet(statsData);
    statsWorksheet['!cols'] = [{ wch: 35 }, { wch: 25 }, { wch: 30 }];

    const statsRange = XLSX.utils.decode_range(statsWorksheet['!ref'] || 'A1:C30');
    
    for (let R = 0; R <= statsRange.e.r; R++) {
      for (let C = 0; C <= statsRange.e.c; C++) {
        const address = XLSX.utils.encode_cell({ r: R, c: C });
        if (!statsWorksheet[address]) continue;
        
        const value = statsWorksheet[address].v;
        
        // Encabezados con el nuevo Verde Bosque
        if (value && typeof value === 'string' && (value.includes('📊') || value.includes('⚠️') || value.includes('📁') || value.includes('🔍') || value.includes('👤'))) {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 12, name: "Calibri", color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "065F46" }, patternType: "solid" },
            alignment: { horizontal: "left", vertical: "center" }
          };
        } 
        else if (value === '⚠️ Requiere atención' || value === '⚠️ Revisar inventario') {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "991B1B" } },
            fill: { fgColor: { rgb: "FEE2E2" }, patternType: "solid" }
          };
        }
        else if (value === '✅ Stock OK' || value === '✅ Stock saludable') {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "166534" } },
            fill: { fgColor: { rgb: "DCFCE7" }, patternType: "solid" }
          };
        }
        else if (R > 0 && C === 0 && value && !value.includes('📊') && !value.includes('⚠️') && !value.includes('📁') && !value.includes('🔍') && !value.includes('👤')) {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri" },
            fill: { fgColor: { rgb: "F1F5F9" }, patternType: "solid" }
          };
        }
        else if (C === 1 && typeof value === 'number') {
          statsWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "1E3A8A" } },
            alignment: { horizontal: "right", vertical: "center" }
          };
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, statsWorksheet, '📊 Estadísticas');

    // ==================== HOJA DE RESUMEN ====================
    const summaryData = [
      { 'INFORME': '🏆 Puerta del Sol - Reporte de Productos', 'DETALLE': new Date().toLocaleString('es-AR'), '': '' },
      { 'INFORME': '', 'DETALLE': '', '': '' },
      { 'INFORME': '📈 RESUMEN GENERAL', 'DETALLE': '', '': '' },
      { 'INFORME': 'Total de productos registrados:', 'DETALLE': totalProducts, '': '' },
      { 'INFORME': 'Productos activos (publicados):', 'DETALLE': publishedCount, '': '' },
      { 'INFORME': 'Productos destacados:', 'DETALLE': featuredCount, '': '' },
      { 'INFORME': 'Productos sin stock:', 'DETALLE': outOfStockCount, '': '' },
      { 'INFORME': 'Productos con bajo stock (≤5):', 'DETALLE': lowStockCount, '': '' },
      { 'INFORME': '', 'DETALLE': '', '': '' },
      { 'INFORME': '💰 VALORES ECONÓMICOS', 'DETALLE': '', '': '' },
      { 'INFORME': 'Valor total del inventario:', 'DETALLE': `$${totalValue.toLocaleString('es-AR')}`, '': '' },
      { 'INFORME': 'Precio promedio por producto:', 'DETALLE': `$${Math.round(totalValue / totalProducts).toLocaleString('es-AR')}`, '': '' },
      { 'INFORME': '', 'DETALLE': '', '': '' },
      { 'INFORME': '👤 INFORMACIÓN DEL REPORTE', 'DETALLE': '', '': '' },
      { 'INFORME': 'Reporte generado por:', 'DETALLE': authUser.email, '': '' },
      { 'INFORME': 'Rol:', 'DETALLE': authUser.role === 'ADMIN' ? 'Administrador' : 'Usuario', '': '' },
      { 'INFORME': 'Fecha de generación:', 'DETALLE': new Date().toLocaleString('es-AR'), '': '' },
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
        }
        else if (value && typeof value === 'string' && (value.includes('📈') || value.includes('💰') || value.includes('👤'))) {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 12, name: "Calibri", color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "1E3A8A" }, patternType: "solid" },
            alignment: { horizontal: "left", vertical: "center" }
          };
        }
        else if (C === 0 && value && typeof value === 'string' && !value.includes('🏆') && !value.includes('📈') && !value.includes('💰') && !value.includes('👤')) {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri" },
            fill: { fgColor: { rgb: "F8FAFC" }, patternType: "solid" }
          };
        }
        else if (C === 1 && typeof value === 'number') {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "0F172A" } },
            alignment: { horizontal: "right", vertical: "center" }
          };
        }
        else if (C === 1 && value && typeof value === 'string' && value.includes('$')) {
          summaryWorksheet[address].s = {
            font: { bold: true, sz: 10, name: "Calibri", color: { rgb: "16A34A" } },
            alignment: { horizontal: "right", vertical: "center" }
          };
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, '📄 Resumen');

    // Generar archivo Excel
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    const fileName = `productos_${formatDate(new Date())}.xlsx`;

    return new NextResponse(excelBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error('Error al exportar productos:', error);
    return NextResponse.json(
      { error: 'Error al exportar productos' },
      { status: 500 }
    );
  }
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    coffee: '☕ Café',
    alfajores: '🍪 Alfajor',
    desserts: '🍰 Postre',
    pastries: '🥐 Panadería'
  };
  return labels[category] || category;
}

function getCategoriesCount(products: any[]): Record<string, number> {
  const counts: Record<string, number> = {};
  products.forEach(product => {
    const label = getCategoryLabel(product.category);
    counts[label] = (counts[label] || 0) + 1;
  });
  return counts;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}