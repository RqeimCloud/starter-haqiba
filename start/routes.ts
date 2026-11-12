/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
*/

import router from '@adonisjs/core/services/router'

const NotesController = () => import('#controllers/notes_controller')
const HealthController = () => import('#controllers/health_controller')

router.get('/', [NotesController, 'index'])
router.post('/notes', [NotesController, 'store'])
router.get('/health', [HealthController])
