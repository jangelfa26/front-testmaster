'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/contexto/AuthContexto';
import api from '@/servicios/api';

export default function PaginaPerfil() {
    const { usuario, setUsuario } = useAuth();

    const [formulario, setFormulario] = useState({
        usuario: usuario?.usuario ?? '',
        email:   usuario?.email   ?? '',
    });
    const [contrasena, setContrasena] = useState({
        contrasena_actual:             '',
        contrasena_nueva:              '',
        contrasena_nueva_confirmation: '',
    });

    const [guardandoPerfil, setGuardandoPerfil]         = useState(false);
    const [guardandoContrasena, setGuardandoContrasena] = useState(false);
    const [subiendoImagen, setSubiendoImagen]           = useState(false);
    const [exitoPerfil, setExitoPerfil]                 = useState('');
    const [exitoContrasena, setExitoContrasena]         = useState('');
    const [errorPerfil, setErrorPerfil]                 = useState('');
    const [errorContrasena, setErrorContrasena]         = useState('');
    const [errorConfirmacion, setErrorConfirmacion]     = useState('');
    const inputImagenRef                                = useRef(null);

    const colorRol = () => {
        if (usuario?.rol === 'admin')    return { bg: '#EEEDFE', color: '#534AB7' };
        if (usuario?.rol === 'profesor') return { bg: '#E6F1FB', color: '#0C447C' };
        return { bg: '#EAF3DE', color: '#3B6D11' };
    };
    const colores = colorRol();

    const manejarCambioImagen = async (e) => {
        const archivo = e.target.files?.[0];
        if (!archivo) return;

        const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp'];
        if (!tiposPermitidos.includes(archivo.type)) {
            setErrorPerfil('Solo se permiten imágenes JPG, PNG o WebP.');
            return;
        }
        if (archivo.size > 2 * 1024 * 1024) {
            setErrorPerfil('La imagen no puede superar los 2MB.');
            return;
        }

        setSubiendoImagen(true);
        setErrorPerfil('');
        try {
            const formData = new FormData();
            formData.append('imagen_perfil', archivo);
            const respuesta = await api.put('/auth/perfil', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            // Actualizar el usuario en el contexto y localStorage
            const usuarioActualizado = respuesta.data.datos;
            localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
            setUsuario(usuarioActualizado);
            setExitoPerfil('Imagen de perfil actualizada correctamente.');
        } catch {
            setErrorPerfil('Error al subir la imagen.');
        } finally {
            setSubiendoImagen(false);
        }
    };

    const manejarCambioContrasena = (e) => {
        const { name, value } = e.target;
        setContrasena({ ...contrasena, [name]: value });
        if (name === 'contrasena_nueva_confirmation') {
            setErrorConfirmacion(value && value !== contrasena.contrasena_nueva ? 'Las contraseñas no coinciden' : '');
        }
        if (name === 'contrasena_nueva') {
            setErrorConfirmacion(contrasena.contrasena_nueva_confirmation && value !== contrasena.contrasena_nueva_confirmation ? 'Las contraseñas no coinciden' : '');
        }
    };

    const guardarPerfil = async (e) => {
        e.preventDefault();
        setErrorPerfil('');
        setExitoPerfil('');
        setGuardandoPerfil(true);
        try {
            const respuesta = await api.put('/auth/perfil', formulario);
            const usuarioActualizado = respuesta.data.datos;
            localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
            setUsuario(usuarioActualizado);
            setExitoPerfil('Perfil actualizado correctamente.');
        } catch (err) {
            setErrorPerfil(err.response?.data?.mensaje || 'Error al actualizar el perfil.');
        } finally {
            setGuardandoPerfil(false);
        }
    };

    const guardarContrasena = async (e) => {
        e.preventDefault();
        if (errorConfirmacion) return;
        setErrorContrasena('');
        setExitoContrasena('');
        setGuardandoContrasena(true);
        try {
            await api.put('/auth/cambiar-contrasena', {
                contrasena_actual:             contrasena.contrasena_actual,
                contrasena_nueva:              contrasena.contrasena_nueva,
                contrasena_nueva_confirmation: contrasena.contrasena_nueva_confirmation,
            });
            setExitoContrasena('Contraseña cambiada. Vuelve a iniciar sesión.');
            setContrasena({ contrasena_actual: '', contrasena_nueva: '', contrasena_nueva_confirmation: '' });
        } catch (err) {
            setErrorContrasena(err.response?.data?.mensaje || 'Error al cambiar la contraseña.');
        } finally {
            setGuardandoContrasena(false);
        }
    };

    const urlImagenPerfil = usuario?.imagen_perfil
        ? `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${usuario.imagen_perfil}`
        : null;

    return (
        <div className="container" style={{ maxWidth: 640 }}>
            <div className="mb-4">
                <h2 className="mb-1" style={{ fontWeight: 500 }}>Mi perfil</h2>
                <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                    Gestiona tu información personal y contraseña
                </p>
            </div>

            {/* Avatar */}
            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
                <div className="card-body p-4">
                    <div className="d-flex align-items-center gap-4">
                        {/* Imagen o inicial */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            {urlImagenPerfil ? (
                                <img src={urlImagenPerfil} alt="Perfil"
                                     style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{
                                    width: 72, height: 72, borderRadius: '50%',
                                    background: colores.bg, color: colores.color,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 32, fontWeight: 500,
                                }}>
                                    {usuario?.usuario?.charAt(0).toUpperCase()}
                                </div>
                            )}
                            {/* Botón cambiar imagen */}
                            <button onClick={() => inputImagenRef.current?.click()}
                                    disabled={subiendoImagen}
                                    style={{
                                        position: 'absolute', bottom: 0, right: 0,
                                        width: 24, height: 24, borderRadius: '50%',
                                        background: '#185FA5', border: '2px solid #fff',
                                        color: '#fff', display: 'flex', alignItems: 'center',
                                        justifyContent: 'center', cursor: 'pointer', padding: 0,
                                    }}>
                                {subiendoImagen
                                    ? <span className="spinner-border" style={{ width: 10, height: 10, borderWidth: 2 }}></span>
                                    : <i className="bi bi-camera-fill" style={{ fontSize: 11 }}></i>
                                }
                            </button>
                            <input ref={inputImagenRef} type="file"
                                   accept="image/jpeg,image/png,image/webp"
                                   style={{ display: 'none' }}
                                   onChange={manejarCambioImagen} />
                        </div>

                        <div>
                            <div style={{ fontSize: 18, fontWeight: 500 }}>{usuario?.usuario}</div>
                            <div style={{ fontSize: 14, color: '#6c757d' }}>{usuario?.email}</div>
                            <span className="badge rounded-pill mt-1 px-3"
                                  style={{ background: colores.bg, color: colores.color, fontWeight: 400 }}>
                                {usuario?.rol}
                            </span>
                            <div style={{ fontSize: 12, color: '#adb5bd', marginTop: 4 }}>
                                Haz clic en la cámara para cambiar la foto · JPG, PNG o WebP · máx. 2MB
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Editar datos */}
            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
                <div className="card-body p-4">
                    <h6 style={{ fontSize: 13, fontWeight: 500, color: '#6c757d', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                        Información personal
                    </h6>
                    {exitoPerfil && <div className="alert alert-success py-2" style={{ fontSize: 13 }}>{exitoPerfil}</div>}
                    {errorPerfil && <div className="alert alert-danger py-2"  style={{ fontSize: 13 }}>{errorPerfil}</div>}
                    <form onSubmit={guardarPerfil}>
                        <div className="mb-3">
                            <label className="form-label" style={{ fontSize: 14 }}>Nombre de usuario</label>
                            <input type="text" className="form-control" style={{ borderRadius: 8 }}
                                   value={formulario.usuario}
                                   onChange={(e) => setFormulario({ ...formulario, usuario: e.target.value })}
                                   required />
                        </div>
                        <div className="mb-4">
                            <label className="form-label" style={{ fontSize: 14 }}>Email</label>
                            <input type="email" className="form-control" style={{ borderRadius: 8 }}
                                   value={formulario.email}
                                   onChange={(e) => setFormulario({ ...formulario, email: e.target.value })}
                                   required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ borderRadius: 8 }}
                                disabled={guardandoPerfil}>
                            {guardandoPerfil ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Cambiar contraseña */}
            <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                <div className="card-body p-4">
                    <h6 style={{ fontSize: 13, fontWeight: 500, color: '#6c757d', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                        Cambiar contraseña
                    </h6>
                    {exitoContrasena && <div className="alert alert-success py-2" style={{ fontSize: 13 }}>{exitoContrasena}</div>}
                    {errorContrasena && <div className="alert alert-danger py-2"  style={{ fontSize: 13 }}>{errorContrasena}</div>}
                    <form onSubmit={guardarContrasena}>
                        <div className="mb-3">
                            <label className="form-label" style={{ fontSize: 14 }}>Contraseña actual</label>
                            <input type="password" name="contrasena_actual"
                                   className="form-control" style={{ borderRadius: 8 }}
                                   placeholder="••••••••"
                                   value={contrasena.contrasena_actual}
                                   onChange={manejarCambioContrasena} required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label" style={{ fontSize: 14 }}>Nueva contraseña</label>
                            <input type="password" name="contrasena_nueva"
                                   className={`form-control ${contrasena.contrasena_nueva && contrasena.contrasena_nueva.length < 8 ? 'is-invalid' : ''}`}
                                   style={{ borderRadius: 8 }}
                                   placeholder="Mínimo 8 caracteres"
                                   value={contrasena.contrasena_nueva}
                                   onChange={manejarCambioContrasena} required />
                            {contrasena.contrasena_nueva && contrasena.contrasena_nueva.length < 8 && (
                                <div className="invalid-feedback">Mínimo 8 caracteres</div>
                            )}
                        </div>
                        <div className="mb-4">
                            <label className="form-label" style={{ fontSize: 14 }}>Repetir nueva contraseña</label>
                            <input type="password" name="contrasena_nueva_confirmation"
                                   className={`form-control ${errorConfirmacion ? 'is-invalid' : contrasena.contrasena_nueva_confirmation && !errorConfirmacion ? 'is-valid' : ''}`}
                                   style={{ borderRadius: 8 }}
                                   placeholder="Repite la nueva contraseña"
                                   value={contrasena.contrasena_nueva_confirmation}
                                   onChange={manejarCambioContrasena} required />
                            {errorConfirmacion && <div className="invalid-feedback">{errorConfirmacion}</div>}
                        </div>
                        <button type="submit" className="btn btn-outline-primary" style={{ borderRadius: 8 }}
                                disabled={guardandoContrasena || !!errorConfirmacion || !contrasena.contrasena_actual}>
                            {guardandoContrasena ? 'Cambiando...' : 'Cambiar contraseña'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}