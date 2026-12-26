
import { checkUrl } from "../../middleware/debug.js";
import { errorHandle } from "../../middleware/error.js";
import { handleDeleteFile, handleRenameFile, sendDirectoryItems } from "./files.controller.js";

import e from "express";

const router = e.Router()
router.use(e.static('./storage'))
router.use(checkUrl)
router.get('/{*splat}',sendDirectoryItems )
router.patch('/*splat', handleRenameFile)
router.delete('/*splat', handleDeleteFile)
router.use(errorHandle)
export default router

