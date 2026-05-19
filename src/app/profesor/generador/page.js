'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearTest, subirPDFDeTest, publicarTest } from '@/servicios/api';
import Link from 'next/link';

const TIPOS_BLOQUE = [
    { tipo: 'titulo_seccion', etiqueta: 'Título de sección', icono: 'type-h2' },
    { tipo: 'instrucciones',  etiqueta: 'Instrucciones',     icono: 'info-circle' },
    { tipo: 'opcion_multiple', etiqueta: 'Opción múltiple',  icono: 'list-ul' },
    { tipo: 'verdadero_falso', etiqueta: 'Verdadero / Falso', icono: 'toggle-on' },
    { tipo: 'respuesta_corta', etiqueta: 'Respuesta corta',  icono: 'pencil' },
    { tipo: 'desarrollo',      etiqueta: 'Desarrollo',       icono: 'textarea' },
];

let contadorId = 0;
const nuevoId = () => ++contadorId;

const bloqueInicial = (tipo) => {
    const base = { id: nuevoId(), tipo };
    if (tipo === 'titulo_seccion') return { ...base, contenido: 'Nueva sección' };
    if (tipo === 'instrucciones')  return { ...base, contenido: 'Instrucciones del ejercicio.' };
    if (tipo === 'opcion_multiple') return {
        ...base,
        pregunta: '',
        opciones: ['', '', '', ''],
    };
    if (tipo === 'verdadero_falso') return { ...base, pregunta: '' };
    if (tipo === 'respuesta_corta') return { ...base, pregunta: '', lineas: 2 };
    if (tipo === 'desarrollo')      return { ...base, pregunta: '', lineas: 6 };
    return base;
};

export default function PaginaGeneradorExamen() {
    const router = useRouter();

    const [titulo, setTitulo]           = useState('');
    const [asignatura, setAsignatura]   = useState('');
    const [curso, setCurso]             = useState('');
    const [bloques, setBloques]         = useState([]);
    const [guardando, setGuardando]     = useState(false);
    const [error, setError]             = useState('');
    const [vista, setVista]             = useState('editor'); // 'editor' | 'preview'

    const agregarBloque = (tipo) => {
        setBloques([...bloques, bloqueInicial(tipo)]);
    };

    const actualizarBloque = (id, cambios) => {
        setBloques(bloques.map(b => b.id === id ? { ...b, ...cambios } : b));
    };

    const eliminarBloque = (id) => {
        setBloques(bloques.filter(b => b.id !== id));
    };

    const moverBloque = (id, direccion) => {
        const indice = bloques.findIndex(b => b.id === id);
        if (direccion === 'arriba' && indice === 0) return;
        if (direccion === 'abajo' && indice === bloques.length - 1) return;
        const nuevos = [...bloques];
        const destino = direccion === 'arriba' ? indice - 1 : indice + 1;
        [nuevos[indice], nuevos[destino]] = [nuevos[destino], nuevos[indice]];
        setBloques(nuevos);
    };

    const actualizarOpcion = (idBloque, indiceOpcion, valor) => {
        setBloques(bloques.map(b => {
            if (b.id !== idBloque) return b;
            const opciones = [...b.opciones];
            opciones[indiceOpcion] = valor;
            return { ...b, opciones };
        }));
    };

const generarYSubir = async () => {
    if (!titulo) { setError('El título del examen es obligatorio.'); return; }
    if (bloques.length === 0) { setError('Añade al menos un bloque al examen.'); return; }

    setGuardando(true);
    setError('');

    try {
        // 1. Crear el test físico en la API
        const respuestaTest = await crearTest({
            titulo,
            descripcion: `${asignatura} — ${curso}`.trim(),
            formato: 'fisico',
            tipo:    'examen',
        });
        const idTest = respuestaTest.data.datos.id_test;

        // 2. Generar PDF con jsPDF desde el HTML
        const { default: jsPDF } = await import('jspdf');
        const { default: html2canvas } = await import('html2canvas');

        // Renderizar la vista previa en un elemento temporal
        const contenedor = document.createElement('div');
        contenedor.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:794px;background:#fff;padding:40px;font-family:Arial,sans-serif;font-size:13px';
        contenedor.innerHTML = generarHTMLExamen().replace('<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>' + titulo + '</title><style>body { font-family: Arial, sans-serif; margin: 0; padding: 0; }@page { size: A4; margin: 2cm; }@media print { body { margin: 0; } }</style></head><body>', '').replace('</body></html>', '');
        document.body.appendChild(contenedor);

        const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true });
        document.body.removeChild(contenedor);

        const pdf = new jsPDF('p', 'mm', 'a4');
        const anchoPDF   = pdf.internal.pageSize.getWidth();
        const altoPDF    = pdf.internal.pageSize.getHeight();
        const anchoImg   = canvas.width;
        const altoImg    = canvas.height;
        const ratio      = anchoPDF / anchoImg;
        const altoPagina = altoPDF / ratio;

        let posicionY = 0;
        while (posicionY < altoImg) {
            const canvasPagina = document.createElement('canvas');
            canvasPagina.width  = anchoImg;
            canvasPagina.height = Math.min(altoPagina, altoImg - posicionY);
            const ctx = canvasPagina.getContext('2d');
            ctx.drawImage(canvas, 0, posicionY, anchoImg, canvasPagina.height, 0, 0, anchoImg, canvasPagina.height);
            const imgData = canvasPagina.toDataURL('image/jpeg', 0.95);
            if (posicionY > 0) pdf.addPage();
            pdf.addImage(imgData, 'JPEG', 0, 0, anchoPDF, canvasPagina.height * ratio);
            posicionY += altoPagina;
        }

        // 3. Convertir PDF a Blob y subir al bucket
        const pdfBlob = pdf.output('blob');
        const formData = new FormData();
        formData.append('archivo', pdfBlob, `${titulo.replace(/\s+/g, '_')}.pdf`);

        await subirPDFDeTest(idTest, formData);

        // 4. Publicar el test
        await publicarTest(idTest);

        // 5. Descargar también localmente
        pdf.save(`${titulo.replace(/\s+/g, '_')}.pdf`);

        router.push('/profesor/tests');
    } catch (err) {
        setError(err.response?.data?.mensaje || 'Error al generar el examen.');
        setGuardando(false);
    }
};

    const generarHTMLExamen = () => {
        let numeroPregunta = 0;

        const bloquesHTML = bloques.map(bloque => {
            if (bloque.tipo === 'titulo_seccion') {
                return `<h2 style="font-size:14px;font-weight:bold;border-bottom:1px solid #000;padding-bottom:4px;margin:20px 0 10px">${bloque.contenido}</h2>`;
            }
            if (bloque.tipo === 'instrucciones') {
                return `<p style="font-style:italic;font-size:11px;margin:8px 0;color:#555">${bloque.contenido}</p>`;
            }
            if (bloque.tipo === 'opcion_multiple') {
                numeroPregunta++;
                const opciones = bloque.opciones
                    .filter(o => o.trim())
                    .map((o, i) => `<div style="margin:4px 0">
                        <span style="display:inline-block;width:16px;height:16px;border:1px solid #000;border-radius:50%;margin-right:6px;vertical-align:middle"></span>
                        ${String.fromCharCode(65 + i)}) ${o}
                    </div>`).join('');
                return `<div style="margin:12px 0">
                    <p style="font-size:12px;margin:0 0 6px"><strong>${numeroPregunta}.</strong> ${bloque.pregunta || 'Pregunta sin texto'}</p>
                    <div style="margin-left:16px;font-size:12px">${opciones}</div>
                </div>`;
            }
            if (bloque.tipo === 'verdadero_falso') {
                numeroPregunta++;
                return `<div style="margin:12px 0">
                    <p style="font-size:12px;margin:0 0 6px"><strong>${numeroPregunta}.</strong> ${bloque.pregunta || 'Pregunta sin texto'}</p>
                    <div style="margin-left:16px;font-size:12px">
                        <span style="display:inline-block;width:16px;height:16px;border:1px solid #000;border-radius:50%;margin-right:6px;vertical-align:middle"></span> Verdadero
                        &nbsp;&nbsp;&nbsp;
                        <span style="display:inline-block;width:16px;height:16px;border:1px solid #000;border-radius:50%;margin-right:6px;vertical-align:middle"></span> Falso
                    </div>
                </div>`;
            }
            if (bloque.tipo === 'respuesta_corta' || bloque.tipo === 'desarrollo') {
                numeroPregunta++;
                const lineas = Array(bloque.lineas || 3).fill(
                    `<div style="border-bottom:1px solid #aaa;height:20px;margin:4px 0"></div>`
                ).join('');
                return `<div style="margin:12px 0">
                    <p style="font-size:12px;margin:0 0 6px"><strong>${numeroPregunta}.</strong> ${bloque.pregunta || 'Pregunta sin texto'}</p>
                    <div style="margin-left:0">${lineas}</div>
                </div>`;
            }
            return '';
        }).join('');

        return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>${titulo}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
  @page { size: A4; margin: 2cm; }
  @media print { body { margin: 0; } }
</style>
</head>
<body>
  <div style="border-bottom:2px solid #000;padding-bottom:12px;margin-bottom:16px">
    <table style="width:100%;font-size:11px">
      <tr>
        <td style="width:60%">
          <strong style="font-size:15px">${titulo}</strong><br>
          ${asignatura ? `<span>${asignatura}</span>` : ''}
          ${curso ? `<span> · ${curso}</span>` : ''}
        </td>
        <td style="text-align:right">
          <div>Nombre: ___________________________</div>
          <div style="margin-top:6px">Fecha: _______________</div>
          <div style="margin-top:6px">Calificación: _________</div>
        </td>
      </tr>
    </table>
  </div>
  ${bloquesHTML}
</body>
</html>`;
    };

    return (
        <div className="container-fluid">
            {/* Cabecera */}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <div className="d-flex align-items-center gap-3">
                    <Link href="/profesor/tests" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}>
                        <i className="bi bi-arrow-left"></i>
                    </Link>
                    <div>
                        <h2 className="mb-0" style={{ fontWeight: 500 }}>Generador de examen físico</h2>
                        <span className="text-muted" style={{ fontSize: 13 }}>
                            Construye el examen bloque a bloque y genera el PDF para imprimir
                        </span>
                    </div>
                </div>
                <div className="d-flex gap-2">
                    <button className={`btn btn-sm ${vista === 'editor' ? 'btn-primary' : 'btn-outline-secondary'}`}
                            style={{ borderRadius: 8 }}
                            onClick={() => setVista('editor')}>
                        <i className="bi bi-pencil me-1"></i>Editor
                    </button>
                    <button className={`btn btn-sm ${vista === 'preview' ? 'btn-primary' : 'btn-outline-secondary'}`}
                            style={{ borderRadius: 8 }}
                            onClick={() => setVista('preview')}>
                        <i className="bi bi-eye me-1"></i>Vista previa
                    </button>
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row g-4">
                {/* Panel izquierdo — herramientas */}
                <div className="col-12 col-md-3">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: 12, position: 'sticky', top: 80 }}>
                        <div className="card-body p-3">
                            <div style={{ fontSize: 12, fontWeight: 500, color: '#6c757d', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                Añadir bloque
                            </div>
                            <div className="d-flex flex-column gap-2">
                                {TIPOS_BLOQUE.map((tipo) => (
                                    <button key={tipo.tipo}
                                            className="btn btn-outline-secondary text-start"
                                            style={{ borderRadius: 8, fontSize: 13 }}
                                            onClick={() => agregarBloque(tipo.tipo)}>
                                        <i className={`bi bi-${tipo.icono} me-2`}></i>
                                        {tipo.etiqueta}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel central — editor o preview */}
                <div className="col-12 col-md-6">
                    {vista === 'editor' ? (
                        <div className="d-flex flex-column gap-3">
                            {/* Datos del examen */}
                            <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                                <div className="card-body p-4">
                                    <div style={{ fontSize: 12, fontWeight: 500, color: '#6c757d', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                        Datos del examen
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label" style={{ fontSize: 13 }}>
                                            Título <span className="text-danger">*</span>
                                        </label>
                                        <input type="text" className="form-control"
                                               placeholder="Ej: Examen Tema 3 — La célula"
                                               value={titulo}
                                               onChange={(e) => setTitulo(e.target.value)} />
                                    </div>
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <label className="form-label" style={{ fontSize: 13 }}>Asignatura</label>
                                            <input type="text" className="form-control"
                                                   placeholder="Ej: Biología"
                                                   value={asignatura}
                                                   onChange={(e) => setAsignatura(e.target.value)} />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label" style={{ fontSize: 13 }}>Curso</label>
                                            <input type="text" className="form-control"
                                                   placeholder="Ej: 2ºA"
                                                   value={curso}
                                                   onChange={(e) => setCurso(e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bloques */}
                            {bloques.length === 0 ? (
                                <div className="text-center py-5" style={{ border: '2px dashed #dee2e6', borderRadius: 12 }}>
                                    <i className="bi bi-layout-text-window" style={{ fontSize: 40, color: '#dee2e6' }}></i>
                                    <p className="text-muted mt-2 mb-0" style={{ fontSize: 14 }}>
                                        Añade bloques desde el panel de la izquierda
                                    </p>
                                </div>
                            ) : (
                                bloques.map((bloque, indice) => (
                                    <div key={bloque.id} className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                                        <div className="card-body p-4">
                                            {/* Controles del bloque */}
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <span className="badge rounded-pill"
                                                      style={{ background: '#E6F1FB', color: '#0C447C', fontSize: 11, fontWeight: 400 }}>
                                                    {TIPOS_BLOQUE.find(t => t.tipo === bloque.tipo)?.etiqueta}
                                                </span>
                                                <div className="d-flex gap-1">
                                                    <button className="btn btn-sm btn-outline-secondary"
                                                            style={{ borderRadius: 6, padding: '2px 8px' }}
                                                            onClick={() => moverBloque(bloque.id, 'arriba')}
                                                            disabled={indice === 0}>
                                                        <i className="bi bi-arrow-up" style={{ fontSize: 12 }}></i>
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-secondary"
                                                            style={{ borderRadius: 6, padding: '2px 8px' }}
                                                            onClick={() => moverBloque(bloque.id, 'abajo')}
                                                            disabled={indice === bloques.length - 1}>
                                                        <i className="bi bi-arrow-down" style={{ fontSize: 12 }}></i>
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-danger"
                                                            style={{ borderRadius: 6, padding: '2px 8px' }}
                                                            onClick={() => eliminarBloque(bloque.id)}>
                                                        <i className="bi bi-trash" style={{ fontSize: 12 }}></i>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Campos según tipo */}
                                            {(bloque.tipo === 'titulo_seccion' || bloque.tipo === 'instrucciones') && (
                                                <input type="text" className="form-control"
                                                       value={bloque.contenido}
                                                       onChange={(e) => actualizarBloque(bloque.id, { contenido: e.target.value })}
                                                       placeholder={bloque.tipo === 'titulo_seccion' ? 'Título de la sección' : 'Texto de instrucciones'} />
                                            )}

                                            {(bloque.tipo === 'opcion_multiple' || bloque.tipo === 'verdadero_falso' ||
                                              bloque.tipo === 'respuesta_corta' || bloque.tipo === 'desarrollo') && (
                                                <div>
                                                    <input type="text" className="form-control mb-3"
                                                           value={bloque.pregunta}
                                                           onChange={(e) => actualizarBloque(bloque.id, { pregunta: e.target.value })}
                                                           placeholder="Enunciado de la pregunta..." />

                                                    {bloque.tipo === 'opcion_multiple' && (
                                                        <div className="d-flex flex-column gap-2">
                                                            {bloque.opciones.map((opcion, i) => (
                                                                <div key={i} className="d-flex align-items-center gap-2">
                                                                    <span style={{ fontSize: 13, fontWeight: 500, minWidth: 20 }}>
                                                                        {String.fromCharCode(65 + i)})
                                                                    </span>
                                                                    <input type="text" className="form-control form-control-sm"
                                                                           value={opcion}
                                                                           onChange={(e) => actualizarOpcion(bloque.id, i, e.target.value)}
                                                                           placeholder={`Opción ${String.fromCharCode(65 + i)}`} />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {bloque.tipo === 'verdadero_falso' && (
                                                        <div className="d-flex gap-3" style={{ fontSize: 13, color: '#6c757d' }}>
                                                            <span>○ Verdadero</span>
                                                            <span>○ Falso</span>
                                                        </div>
                                                    )}

                                                    {(bloque.tipo === 'respuesta_corta' || bloque.tipo === 'desarrollo') && (
                                                        <div className="d-flex align-items-center gap-2">
                                                            <label style={{ fontSize: 13, color: '#6c757d' }}>Líneas:</label>
                                                            <input type="number" className="form-control form-control-sm"
                                                                   style={{ maxWidth: 80 }}
                                                                   min={1} max={20}
                                                                   value={bloque.lineas}
                                                                   onChange={(e) => actualizarBloque(bloque.id, { lineas: parseInt(e.target.value) || 2 })} />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    ) : (
                        /* Vista previa */
                        <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                            <div className="card-body p-4" style={{ fontFamily: 'Arial, sans-serif', fontSize: 13 }}>
                                {/* Cabecera del examen */}
                                <div style={{ borderBottom: '2px solid #000', paddingBottom: 12, marginBottom: 16 }}>
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <strong style={{ fontSize: 16 }}>{titulo || 'Título del examen'}</strong>
                                            {(asignatura || curso) && (
                                                <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>
                                                    {asignatura}{asignatura && curso ? ' · ' : ''}{curso}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ fontSize: 11, textAlign: 'right' }}>
                                            <div>Nombre: ___________________________</div>
                                            <div style={{ marginTop: 6 }}>Fecha: _______________</div>
                                            <div style={{ marginTop: 6 }}>Calificación: _________</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Bloques en preview */}
                                {bloques.length === 0 ? (
                                    <p className="text-muted text-center py-4" style={{ fontSize: 13 }}>
                                        El examen está vacío. Añade bloques en el editor.
                                    </p>
                                ) : (() => {
                                    let numP = 0;
                                    return bloques.map((bloque) => {
                                        if (bloque.tipo === 'titulo_seccion') {
                                            return <h5 key={bloque.id} style={{ fontSize: 13, fontWeight: 'bold', borderBottom: '1px solid #000', paddingBottom: 4, margin: '20px 0 10px' }}>{bloque.contenido}</h5>;
                                        }
                                        if (bloque.tipo === 'instrucciones') {
                                            return <p key={bloque.id} style={{ fontStyle: 'italic', fontSize: 12, color: '#555', margin: '8px 0' }}>{bloque.contenido}</p>;
                                        }
                                        numP++;
                                        if (bloque.tipo === 'opcion_multiple') {
                                            return (
                                                <div key={bloque.id} style={{ margin: '12px 0' }}>
                                                    <p style={{ fontSize: 12, margin: '0 0 6px' }}><strong>{numP}.</strong> {bloque.pregunta || 'Pregunta sin texto'}</p>
                                                    <div style={{ marginLeft: 16 }}>
                                                        {bloque.opciones.filter(o => o.trim()).map((o, i) => (
                                                            <div key={i} style={{ margin: '4px 0', fontSize: 12 }}>
                                                                <span style={{ display: 'inline-block', width: 14, height: 14, border: '1px solid #000', borderRadius: '50%', marginRight: 6, verticalAlign: 'middle' }}></span>
                                                                {String.fromCharCode(65 + i)}) {o}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        }
                                        if (bloque.tipo === 'verdadero_falso') {
                                            return (
                                                <div key={bloque.id} style={{ margin: '12px 0' }}>
                                                    <p style={{ fontSize: 12, margin: '0 0 6px' }}><strong>{numP}.</strong> {bloque.pregunta || 'Pregunta sin texto'}</p>
                                                    <div style={{ marginLeft: 16, fontSize: 12 }}>
                                                        <span style={{ display: 'inline-block', width: 14, height: 14, border: '1px solid #000', borderRadius: '50%', marginRight: 6, verticalAlign: 'middle' }}></span> Verdadero
                                                        &nbsp;&nbsp;&nbsp;
                                                        <span style={{ display: 'inline-block', width: 14, height: 14, border: '1px solid #000', borderRadius: '50%', marginRight: 6, verticalAlign: 'middle' }}></span> Falso
                                                    </div>
                                                </div>
                                            );
                                        }
                                        if (bloque.tipo === 'respuesta_corta' || bloque.tipo === 'desarrollo') {
                                            return (
                                                <div key={bloque.id} style={{ margin: '12px 0' }}>
                                                    <p style={{ fontSize: 12, margin: '0 0 6px' }}><strong>{numP}.</strong> {bloque.pregunta || 'Pregunta sin texto'}</p>
                                                    {Array(bloque.lineas || 3).fill(0).map((_, i) => (
                                                        <div key={i} style={{ borderBottom: '1px solid #aaa', height: 20, margin: '4px 0' }}></div>
                                                    ))}
                                                </div>
                                            );
                                        }
                                        return null;
                                    });
                                })()}
                            </div>
                        </div>
                    )}
                </div>

                {/* Panel derecho — acciones */}
                <div className="col-12 col-md-3">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: 12, position: 'sticky', top: 80 }}>
                        <div className="card-body p-3">
                            <div style={{ fontSize: 12, fontWeight: 500, color: '#6c757d', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                Resumen
                            </div>
                            <div className="d-flex flex-column gap-2 mb-4">
                                {[
                                    { label: 'Bloques totales', valor: bloques.length },
                                    { label: 'Preguntas', valor: bloques.filter(b => ['opcion_multiple','verdadero_falso','respuesta_corta','desarrollo'].includes(b.tipo)).length },
                                    { label: 'Secciones', valor: bloques.filter(b => b.tipo === 'titulo_seccion').length },
                                ].map((item) => (
                                    <div key={item.label} className="d-flex justify-content-between align-items-center p-2 rounded"
                                         style={{ background: '#f8f9fa', fontSize: 13 }}>
                                        <span className="text-muted">{item.label}</span>
                                        <strong>{item.valor}</strong>
                                    </div>
                                ))}
                            </div>

                            <button className="btn btn-primary w-100 mb-2"
                                    style={{ borderRadius: 8 }}
                                    onClick={generarYSubir}
                                    disabled={guardando || !titulo || bloques.length === 0}>
                                {guardando ? (
                                    <><span className="spinner-border spinner-border-sm me-2"></span>Generando...</>
                                ) : (
                                    <><i className="bi bi-file-earmark-pdf me-2"></i>Generar PDF</>
                                )}
                            </button>

                            <button className="btn btn-outline-secondary w-100"
                                    style={{ borderRadius: 8 }}
                                    onClick={() => setVista(vista === 'editor' ? 'preview' : 'editor')}>
                                <i className={`bi bi-${vista === 'editor' ? 'eye' : 'pencil'} me-2`}></i>
                                {vista === 'editor' ? 'Vista previa' : 'Volver al editor'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}