import fs from 'node:fs/promises'
import { rename } from 'node:fs/promises'

import { pathToFileURL } from 'node:url'
const rootDir = './storage'
export async function getDirectoryItems(path){
	let items = {}
	try{
	 items = await fs.readdir(`${rootDir}${path}`, {withFileTypes: true})
	 items.forEach(item => {
		if(item.isDirectory())
			item.type = 'dir'
		else 
			item.type = 'file'
	});
	
	}
	 
	catch(err){
		throw new Error('Invalid Directory')
	}
	console.log(items);
	return items
}

export async function renameFile(path, newName){
	const test = 'hello'
	try{
		const separtedPath = path.split('/')
		const oldName = separtedPath[separtedPath.length-1]
		const oldPath = rootDir + path
		const newPath = oldPath.replace(oldName, newName)
		await rename(oldPath, newPath)
	}
	catch(err){
		throw new Error('Error on Rename')
	}
}

export async function deleteFile(path){
	try{
		await fs.rm(rootDir+path, {recursive: true, force: true}
		)
	}
	catch(err){
		throw new Error("Error while Deleting the file")
	}
}
// await getDirectoryItems('/test')
