import { Router } from 'express';
import {
  addContact,
  getContacts,
  getUserProfile,
  removeContact,
  searchUsers,
  updateProfile,
  updateSettings,
  uploadAvatar,
} from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { imageUpload } from '../config/upload';
import { updateProfileSchema, updateSettingsSchema } from '../utils/validators';

const router = Router();

router.use(protect);

router.get('/search', searchUsers);
router.get('/contacts', getContacts);
router.post('/contacts/:userId', addContact);
router.delete('/contacts/:userId', removeContact);
router.put('/profile', validateBody(updateProfileSchema), updateProfile);
router.put('/settings', validateBody(updateSettingsSchema), updateSettings);
router.post('/avatar', imageUpload.single('avatar'), uploadAvatar);
router.get('/:id', getUserProfile);

export default router;
