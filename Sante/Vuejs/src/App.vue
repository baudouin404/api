<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  defaultHealthBase,
  login as apiLogin,
  fetchHealthSummary,
  fetchHealthUsers,
  deleteHealthUser,
  createHealthUser,
  type HealthSummary,
  type AdminHealthSummary,
  type User,
} from './api'

const DEMO_EMAIL = 'demo@gestion.app'
const DEMO_PASSWORD = 'demo12345'
const ADMIN_EMAIL = 'admin@gestion.app'
const ADMIN_PASSWORD = 'admin1'

const loginEmail = ref(DEMO_EMAIL)
const loginPassword = ref(DEMO_PASSWORD)

const token = ref(localStorage.getItem('vue_sante_token') || '')
const summaryData = ref<HealthSummary | AdminHealthSummary | null>(null)
const usersList = ref<User[]>([])
const newUser = ref({ nom: '', email: '', type_utilisateur: 'standard' })
const loadingAuth = ref(false)
const loginError = ref('')

const activeSection = ref<'overview'|'suivi'|'traitements'|'admin'>('overview')

const loadSummary = async () => {
  try {
    const data = await fetchHealthSummary(defaultHealthBase, token.value, true)
    summaryData.value = data
    if ('admin' in data && data.admin) {
      const users = await fetchHealthUsers(defaultHealthBase, token.value)
      usersList.value = users
      activeSection.value = 'admin'
    } else {
      activeSection.value = 'overview'
    }
  } catch (e: any) {
    try {
       const dataDefault = await fetchHealthSummary(defaultHealthBase, token.value, false)
       summaryData.value = dataDefault
       activeSection.value = 'overview'
    } catch {
       logout()
    }
  }
}

const handleLogin = async (emailToUse: string, passwordToUse: string) => {
  loginError.value = ''
  loadingAuth.value = true
  try {
    const res = await apiLogin(defaultHealthBase, emailToUse, passwordToUse)
    token.value = res.access_token
    localStorage.setItem('vue_sante_token', token.value)
    await loadSummary()
  } catch (e: any) {
    loginError.value = e.message
  } finally {
    loadingAuth.value = false
  }
}

const loginAsUser = () => handleLogin(loginEmail.value, loginPassword.value)
const loginAsAdmin = () => handleLogin(ADMIN_EMAIL, ADMIN_PASSWORD)

const mockOAuthLogin = (provider: string) => {
    alert(`Connexion avec ${provider} en cours de développement.`)
}

const logout = () => {
  token.value = ''
  summaryData.value = null
  usersList.value = []
  localStorage.removeItem('vue_sante_token')
}

const deleteUser = async (id: string | number) => {
  if (!confirm('Voulez-vous supprimer cet utilisateur ?')) return
  try {
    await deleteHealthUser(defaultHealthBase, token.value, id)
    loadSummary()
  } catch (e: any) {
    alert(e.message)
  }
}

const addUser = async () => {
  if (!newUser.value.nom || !newUser.value.email) {
    alert('Veuillez remplir le nom et l\'email.')
    return
  }
  try {
    await createHealthUser(defaultHealthBase, token.value, newUser.value)
    newUser.value = { nom: '', email: '', type_utilisateur: 'standard' }
    loadSummary()
  } catch (e: any) {
    alert(e.message)
  }
}

onMounted(() => {
  if (token.value) loadSummary()
})

const isAdmin = () => summaryData.value && 'admin' in summaryData.value && summaryData.value.admin
</script>

<template>
  <div v-if="!token || !summaryData" class="login-container">
    <div class="login-card">
      <div class="icon-brand emerald">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
      </div>
      <h2>Santé API</h2>
      <p class="subtitle">Connectez-vous pour le suivi de votre activité et vos traitements quotidiens.</p>
      
      <div class="form">
        <input v-model="loginEmail" type="email" placeholder="Email" />
        <input v-model="loginPassword" type="password" placeholder="Mot de passe" />
        <p v-if="loginError" class="error">{{ loginError }}</p>
        
        <button @click="loginAsUser" :disabled="loadingAuth" class="btn btn-emerald w-full">Se connecter en tant qu'Utilisateur</button>
        <button @click="loginAsAdmin" :disabled="loadingAuth" class="btn btn-dark w-full mt-2">Se connecter en tant qu'Administrateur</button>
      </div>

      <div class="divider"><span>Ou continuer avec</span></div>

      <div class="social-btns">
         <button @click="mockOAuthLogin('Google')" class="btn-social">
            <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Google
         </button>
         <button @click="mockOAuthLogin('Apple')" class="btn-social">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.365 21.464c-1.144.15-2.285-.506-3.415-.506-1.127 0-2.316.68-3.456.66-1.5-.029-2.89-.877-3.664-2.213-1.575-2.73-2.124-7.7.834-10.373 1.258-1.139 2.873-1.442 4.093-1.42 1.34.026 2.58.914 3.267.914.685 0 2.115-1.042 3.708-.888 1.58.15 3.033.784 3.939 2.12-3.35 1.954-2.83 6.84 1.455 8.647-.736 1.83-1.637 3.513-3.15 3.639-1.28.106-2.58-.58-3.61-.58zM15.426 4.966c.642-.77 1.077-1.848.958-2.923-1.002.046-2.228.67-2.887 1.44-.588.68-1.056 1.776-.921 2.83 1.118.087 2.208-.577 2.85-1.347z"/></svg>
            Apple
         </button>
      </div>
    </div>
  </div>

  <div v-else class="app-layout">
     <aside class="sidebar">
        <div class="sidebar-header">
           <div class="icon-brand emerald sm">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
           </div>
           <div>
              <h1>API Santé</h1>
              <p class="role">{{ summaryData.user.type_utilisateur }}</p>
           </div>
        </div>
        <nav>
           <button :class="['nav-item', activeSection === 'overview' ? 'active emerald' : '']" @click="activeSection = 'overview'">Vue d'ensemble</button>
           <button :class="['nav-item', activeSection === 'suivi' ? 'active emerald' : '']" @click="activeSection = 'suivi'">Suivi Quotidien</button>
           <button :class="['nav-item', activeSection === 'traitements' ? 'active emerald' : '']" @click="activeSection = 'traitements'">Traitements & Rappels</button>
           <button v-if="isAdmin()" :class="['nav-item', activeSection === 'admin' ? 'active dark' : '']" @click="activeSection = 'admin'" style="margin-top: 1rem;">Suivi Global (Admin)</button>
        </nav>
        <div class="sidebar-footer">
           <button @click="logout" class="nav-item danger">Déconnexion</button>
        </div>
     </aside>

     <main class="content">
        <header class="content-header">
           <h2>{{ activeSection === 'overview' ? "Vue d'ensemble" : activeSection === 'suivi' ? "Suivi Quotidien" : activeSection === 'traitements' ? "Traitements & Rappels" : "Dashboard Administrateur" }}</h2>
        </header>

        <!-- OVERVIEW -->
        <div v-if="activeSection === 'overview'" class="section-content">
           <div class="grid">
              <div class="card stat-card">
                 <p class="label">Mesures enregistrées</p>
                 <p class="value">{{ summaryData.health.health_data_count }}</p>
              </div>
              <div class="card stat-card">
                 <p class="label">Activités suivies</p>
                 <p class="value">{{ summaryData.health.activities_count }}</p>
              </div>
              <div class="card stat-card emerald-bg">
                 <p class="label">Médicaments Actifs</p>
                 <p class="value">{{ summaryData.health.medications_active_count ?? summaryData.health.medications_count ?? 0 }}</p>
                 <p class="sub">+2 pilules aujourd'hui</p>
              </div>
           </div>
           <div class="card mt" style="padding: 2rem;">
              <h3 style="margin-bottom: 1rem;">Dernière Activité</h3>
              <div class="activity-row"><span>🏃 Course à pied</span> <span>5.2 km - 350 kcal</span></div>
              <div class="activity-row"><span>🩸 Tension artérielle</span> <span>120 / 80 mmHg (Normal)</span></div>
              <div class="activity-row"><span>💊 Médicament</span> <span>Doliprane 1000mg pris à 08:00</span></div>
           </div>
        </div>

        <!-- SUIVI QUOTIDIEN -->
        <div v-if="activeSection === 'suivi'" class="section-content">
           <div class="grid cols-2">
              <div class="card bg-pattern">
                 <h3>Rythme Cardiaque</h3>
                 <div class="heartbeat" style="font-size: 3rem; margin: 1.5rem 0; color: #ef4444;">❤️ 72 BPM</div>
                 <p style="color: var(--text-muted)">En repos - Excellent</p>
              </div>
              <div class="card">
                 <h3>Données Corps</h3>
                 <div class="activity-row"><span>Poids</span> <span>71 kg</span></div>
                 <div class="activity-row"><span>Hydratation</span> <span>1.2L / 2L</span></div>
                 <div class="activity-row"><span>Sommeil</span> <span>7h 15m</span></div>
                 <button class="btn btn-emerald mt w-full">Ajouter une mesure</button>
              </div>
           </div>
        </div>

        <!-- TRAITEMENTS -->
        <div v-if="activeSection === 'traitements'" class="section-content">
           <div class="card">
              <h3>Vos rappels du jour</h3>
              <div class="med-row done">
                 <div><span>💊 Vitamine C</span><br/><small>08:00</small></div>
                 <span class="badge badge-success">Pris</span>
              </div>
              <div class="med-row pending">
                 <div><span>💊 Traitement allergies</span><br/><small>13:00</small></div>
                 <button class="btn btn-emerald sm">Valider la prise</button>
              </div>
              <div class="med-row pending">
                 <div><span>💊 Magnésium</span><br/><small>20:00</small></div>
                 <button class="btn btn-emerald sm">Valider la prise</button>
              </div>
           </div>
        </div>

        <!-- ADMIN DASHBOARD -->
        <div v-if="activeSection === 'admin' && isAdmin()" class="section-content">
           <div class="card border-red bg-red-light mb">
              <h3 style="color: #991b1b; display: flex; align-items: center; gap: 0.5rem;">
                 <span class="pulsing-dot red"></span> Alertes Systèmes (Live)
              </h3>
              <div class="alert-box mt">
                 <p><strong>Alerte Critique (ID #{{ usersList[2]?.id || '4F' }}) - {{ usersList[2]?.nom || 'Marc L.' }}</strong></p>
                 <p style="color: #7f1d1d;">Capteur cardiaque s'affole (145 BPM régulier au repos). Le système a notifié l'entité médicale de garde.</p>
                 <button class="btn btn-dark sm mt" style="background:#7f1d1d; border-color:#7f1d1d;">Suivre le dossier</button>
              </div>
           </div>

           <div class="card">
              <h3>Gestion des Utilisateurs</h3>
              <div class="admin-form">
                 <input v-model="newUser.nom" placeholder="Nom" />
                 <input type="email" v-model="newUser.email" placeholder="Email" />
                 <select v-model="newUser.type_utilisateur">
                    <option value="standard">Standard</option>
                    <option value="coach">Coach</option>
                    <option value="admin">Administrateur</option>
                 </select>
                 <button @click="addUser" class="btn btn-dark">Ajouter (pwd: admin1)</button>
              </div>

              <div class="table-wrapper">
                 <table>
                    <thead>
                       <tr>
                          <th>ID</th>
                          <th>Nom</th>
                          <th>Email</th>
                          <th>Rôle</th>
                          <th style="text-align: right;">Actions</th>
                       </tr>
                    </thead>
                    <tbody>
                       <tr v-for="u in usersList" :key="u.id">
                          <td><span class="text-mono">#{{ String(u.id).substring(0,8) }}</span></td>
                          <td><strong>{{ u.nom }}</strong></td>
                          <td>{{ u.email }}</td>
                          <td><span :class="['badge', u.type_utilisateur === 'admin' ? 'badge-admin' : 'badge-standard']">{{ u.type_utilisateur }}</span></td>
                          <td style="text-align: right;">
                             <button v-if="u.id !== summaryData?.user?.id" @click="deleteUser(u.id)" class="btn danger sm">Supprimer</button>
                          </td>
                       </tr>
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
     </main>
  </div>
</template>

<style>
/* New App Layout Styles integrating into style.css base */
.login-container {
   min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1rem;
   background: var(--bg-color);
}
.login-card {
   background: var(--card-bg); width: 100%; max-width: 400px; padding: 2.5rem;
   border-radius: 24px; box-shadow: var(--shadow-md); border: 1px solid var(--border-color);
}
.icon-brand { width: 50px; height: 50px; border-radius: 14px; display: flex; align-items: center; justify-content: center; margin-bottom: 1.5rem; color: #fff;}
.icon-brand.emerald { background: #10b981; }
.icon-brand.sm { width: 40px; height: 40px; border-radius: 10px; margin-bottom:0;}
.icon-brand svg { width: 24px; height: 24px; }
.subtitle { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.5rem; margin-bottom: 2rem; line-height: 1.5; }
.form { display: flex; flex-direction: column; gap: 1rem; }
.form input { width: 100%; padding: 0.8rem 1.2rem; border-radius: 12px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); fill: none; transition: 0.2s;}
.form input:focus { border-color: #10b981; outline: none; }
.btn { padding: 0.8rem 1.2rem; border-radius: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; border: 1px solid transparent; text-align: center;}
.btn.w-full { width: 100%; }
.btn.sm { padding: 0.4rem 0.8rem; font-size: 0.8rem; }
.btn-emerald { background: #10b981; color: #fff; }
.btn-emerald:hover { background: #059669; }
.btn-dark { background: #0f172a; color: #fff; }
.btn-dark:hover { background: #1e293b; }
.danger { color: #ef4444; border-color: transparent; background: transparent; }
.danger:hover { background: #fef2f2; }
.btn.danger { background: #ef4444; color:#fff; }
.btn.danger:hover { background: #dc2626; }
.error { color: #ef4444; font-size: 0.8rem; font-weight: 600; }
.divider { display: flex; align-items: center; margin: 2rem 0; color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--border-color); }
.divider span { padding: 0 1rem; }
.social-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.btn-social { display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.8rem; border-radius: 12px; border: 1px solid var(--border-color); background: transparent; color: var(--text-main); font-weight: 600; cursor: pointer; transition: 0.2s; }
.btn-social:hover { background: var(--bg-color); }
.btn-social svg { width: 20px; height: 20px; }

/* Dashboard Layout */
.app-layout { display: flex; height: 100vh; overflow: hidden; background: var(--bg-color); }
.sidebar { width: 280px; background: var(--card-bg); border-right: 1px solid var(--border-color); display: flex; flex-direction: column; }
.sidebar-header { padding: 1.5rem; display: flex; align-items: center; gap: 1rem; border-bottom: 1px solid var(--border-color); }
.sidebar-header h1 { font-size: 1.2rem; margin: 0; }
.role { font-size: 0.8rem; color: var(--text-muted); text-transform: capitalize; margin-top:0.2rem;}
.sidebar nav { flex: 1; padding: 1.5rem 1rem; display: flex; flex-direction: column; gap: 0.5rem; overflow-y: auto; }
.nav-item { text-align: left; padding: 0.8rem 1.2rem; border-radius: 12px; border: none; background: transparent; color: var(--text-muted); font-weight: 500; cursor: pointer; transition: 0.2s; }
.nav-item:hover { background: var(--bg-color); color: var(--text-main); }
.nav-item.active.emerald { background: rgba(16,185,129,0.1); color: #10b981; }
.nav-item.active.dark { background: #0f172a; color: #fff; }
.sidebar-footer { padding: 1.5rem 1rem; border-top: 1px solid var(--border-color); }

.content { flex: 1; overflow-y: auto; padding: 2rem 3rem; }
.content-header { margin-bottom: 2rem; }
.content-header h2 { font-size: 2rem; }

/* Utility & Components */
.grid { display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
.cols-2 { grid-template-columns: 1fr 1fr; }
.card { background: var(--card-bg); padding: 1.5rem; border-radius: 20px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm); }
.card.mt { margin-top: 1.5rem; }
.card.mb { margin-bottom: 1.5rem; }
.stat-card .label { font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted); font-weight: 600; letter-spacing: 0.05em; }
.stat-card .value { font-size: 2.5rem; font-weight: 700; margin-top: 0.5rem; }
.emerald-bg { background: linear-gradient(135deg, #10b981, #059669); color: white; border:none; box-shadow: 0 10px 25px -5px rgba(16,185,129,0.4); }
.emerald-bg .label { color: rgba(255,255,255,0.8); }
.emerald-bg .sub { font-size: 0.9rem; margin-top: 0.5rem; opacity: 0.9; }

.activity-row { display: flex; justify-content: space-between; padding: 1rem 0; border-bottom: 1px solid var(--border-color); font-weight: 500; }
.activity-row:last-child { border: none; padding-bottom: 0; }
.bg-pattern { background-image: radial-gradient(var(--border-color) 1px, transparent 1px); background-size: 20px 20px; }

.med-row { display: flex; justify-content: space-between; align-items: center; padding: 1rem; border: 1px solid var(--border-color); border-radius: 12px; margin-bottom: 0.8rem; }
.med-row.done { background: rgba(16,185,129,0.05); border-color: #10b981; }
.med-row small { color: var(--text-muted); font-weight: 600; }
.badge { padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
.badge-success { background: #10b981; color: #fff; }
.badge-admin { background: rgba(139,92,246,0.1); color: #8b5cf6; }
.badge-standard { background: var(--bg-color); color: var(--text-muted); }

.border-red { border-color: #fca5a5; }
.bg-red-light { background: #fef2f2; }
.pulsing-dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
.pulsing-dot.red { background: #ef4444; animation: pulse 2s infinite; }
@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }

.alert-box { border-left: 4px solid #ef4444; padding-left: 1rem; }
.admin-form { display: flex; gap: 0.8rem; margin-bottom: 2rem; background: var(--bg-color); padding: 1rem; border-radius: 16px; align-items: center;}
.admin-form input, .admin-form select { padding: 0.6rem 1rem; border-radius: 10px; border: 1px solid var(--border-color); flex: 1; background: var(--card-bg); color: var(--text-main);}
.text-mono { font-family: monospace; color: var(--text-muted); }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 1rem; border-bottom: 1px solid var(--border-color); text-align: left; }
th { color: var(--text-muted); font-weight: 600; font-size: 0.85rem; text-transform: uppercase; }
</style>
