import express from 'express'
import router from './modules/files/files.routes.js'
import { checkUrl } from './middleware/debug.js'
import { errorHandle } from './middleware/error.js'
const app = express()
app.use(express.json())
app.use( express.static('public'))
app.use('/assets',express.static('assets'))

app.use(checkUrl)
app.use('/api/files', router)
app.use('/', (req,res)=>{
	const rootDir = import.meta.dirname.replace('src', '')
	console.log(rootDir);
	res.sendFile(`${rootDir}/public/index.html`)

})
app.use(errorHandle)
app.listen(4000)