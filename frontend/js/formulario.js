const API_URL = "http://localhost:3000";


//cargar polizas
function cargarPolizas(filtroEstado = '') {
    fetch(`${API_URL}/polizas`)
        .then(response => response.json())
        .then(polizas => {
            if (filtroEstado) {
                polizas = polizas.filter(p => p.estado === filtroEstado);
            }
            mostrarPolizas(polizas);
        })
        .catch(error => console.error('Error:', error));
}
 


//mostrar polizas en la tabla
function mostrarPolizas(polizas) {
    const tbody = document.getElementById('tbodyResultado');
    tbody.innerHTML = '';
    
    polizas.forEach(poliza => {
        const row = document.createElement('tr');
        row.id = `row-${poliza.id_poliza}`;
        
        let estadoStyle = '';
        if (poliza.estado === 'por_vencer') {
            estadoStyle = 'background-color: orange;';
        } else if (poliza.estado === 'vencida') {
            estadoStyle = 'background-color: red; color: white;';
        } else if (poliza.estado === 'renovada') {
            estadoStyle = 'background-color: green; color: white;';
        }
         else if (poliza.estado === 'vigente') {
            estadoStyle = 'background-color: yellow';
        }
 
        row.innerHTML = `
            <td id="id-${poliza.id_poliza}">${poliza.id_poliza}</td>
            <td id="id_cliente-${poliza.id_poliza}">${poliza.id_cliente}</td>
            <td id="fecha-${poliza.id_poliza}">${poliza.fecha_inicio}</td>
            <td id="tipo-${poliza.id_poliza}">${poliza.id_tipo_poliza}</td>
            <td id="vencimiento-${poliza.id_poliza}">${poliza.fecha_vencimiento}</td>
            <td style="${estadoStyle}">${poliza.estado}</td>
            <td><button onclick="habilitarEdicion('${poliza.id_poliza}')">Editar</button>
             <button onclick="toggleGestion('${poliza.id_poliza}')">+ gestion</button>
            <button id="guardar-${poliza.id_poliza}" onclick="guardarEdicion('${poliza.id_poliza}')" style="display:none">Guardar</button></td>
        `;
        tbody.appendChild(row);


        //fila para agregar gestion
        const gestionRow = document.createElement('tr');
        gestionRow.id = `form-gestion-${poliza.id_poliza}`;
        gestionRow.style.display = 'none';
        gestionRow.innerHTML = `
            <td colspan="7">
                <div style="padding: 10px; background-color: #f5f5f5;">
                <br>
                    <b>Nueva Gestión de la póliza</b>
                    <br><br>
                    <label>tipo_contacto:</label>
                    <select id="tipo_contacto-${poliza.id_poliza}">
                        <option value="LLAMADA">LLAMADA</option>
                        <option value="EMAIL">EMAIL</option>
                        <option value="PRESENCIAL">PRESENCIAL</option>
                        <option value="WHATSAPP">WHATSAPP</option>
                    </select>
                    <label>Resultado:</label>
                    <select id="resultado-${poliza.id_poliza}">
                      
                         <option value="PENDIENTE">PENDIENTE</option>
                      <option value="RENOVADO">RENOVADO</option>
                      <option value="NO_INTERESADO">NO INTERESADO</option>
                       <option value="SIN_RESPUESTA">SIN RESPUESTA</option>
                        <option value="VOLVER_LLAMAR">VOLVER A LLAMAR</option>

                    </select>
                    <br><br>
                    <label>Proxima Acción:</label>
                    <input type="date" required id="proxima-accion-${poliza.id_poliza}">
                    <br><br>
                    <label>Comentario:</label>
                    <textarea id="comentario-${poliza.id_poliza}"  rows="2" style="width: 80%;" required ></textarea>
                    <br><br>
                    <button onclick="guardarGestion('${poliza.id_poliza}')">Guardar gestion</button>
                    <button onclick="toggleGestion('${poliza.id_poliza}')">Cancelar</button>
                </div>

                
                   
            </td>
        `;
        tbody.appendChild(gestionRow);


       
    });
}

   
// gestion polizas
function toggleGestion(id_poliza){
const form= document.getElementById(`form-gestion-${id_poliza}`);
form.style.display = form.style.display === 'none' ? 'table-row' : 'none';
}


async function guardarGestion(id_poliza) {
    const tipo= document.getElementById(`tipo_contacto-${id_poliza}`).value;
    const resultado= document.getElementById(`resultado-${id_poliza}`).value;
    const comentario= document.getElementById(`comentario-${id_poliza}`).value;
    const proxima_accion= document.getElementById(`proxima-accion-${id_poliza}`).value;
    const fecha= new Date().toISOString().split('T')[0]; // Fecha actual

    // Validaciones
    if (!tipo) {
        alert('El tipo de contacto es obligatorio');
        return;
    }
    if (!resultado) {
        alert('El resultado es obligatorio');
        return;
    }
    if (!comentario.trim()) {
        alert('El comentario es obligatorio');
        return;
    }

    const res= await fetch(`${API_URL}/gestiones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_poliza, tipo_contacto:tipo, resultado, comentario, proxima_accion, fecha_gestion: fecha })
    });
    if(res.ok){
        alert('Gestión guardada correctamente');
        toggleGestion(id_poliza); // Cerrar el formulario
    } else {
        const data = await res.json();
        alert('Error al guardar la gestión: ' + data.error);
    }
}


// editar polizas
function habilitarEdicion(id_poliza) {
    // Convertir celdas a inputs
const campos = ['fecha', 'vencimiento'];

    campos.forEach(campo => {
        const celda = document.getElementById(`${campo}-${id_poliza}`);
        const valor = celda.textContent;
        celda.innerHTML = `<input type="text" id="input-${campo}-${id_poliza}" value="${valor}">`;
    });
    
    // Ocultar botón editar, mostrar guardar
    document.querySelector(`#row-${id_poliza} button:first-child`).style.display = 'none';
    document.getElementById(`guardar-${id_poliza}`).style.display = 'inline';
}

//
function guardarEdicion(id_poliza) {
    const data = {
        fecha_inicio: document.getElementById(`input-fecha-${id_poliza}`).value,
        fecha_vencimiento: document.getElementById(`input-vencimiento-${id_poliza}`).value
    };
 
    fetch(`${API_URL}/polizas/${id_poliza}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(() => {
        cargarPolizas();
    })
    .catch(error => {
        console.error('Error al guardar:', error);
        alert('Error al guardar los cambios');
    });
}


// filtro
document.addEventListener('DOMContentLoaded', () => {
document.getElementById('btnFiltrar').addEventListener('click', () => {
    const estado = document.getElementById('inputEstado').value.trim();
    if (estado) {
        cargarPolizas(estado);
    } else {
        alert('Por favor, ingrese un estado para filtrar');
    }
});
    document.getElementById('btnLimpiar').addEventListener('click', () => {
        document.getElementById('inputEstado').value = '';
       

        // Limpiar la tabla
    const tbody = document.getElementById('tbodyResultado');
    tbody.innerHTML = '';
    });
 
    // Cargar todas las pólizas al inicio
   cargarPolizas();



});

