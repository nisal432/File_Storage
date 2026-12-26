import { syncBuiltinESMExports } from "node:module";
import { getDirectoryItems } from "./files.service.js";
import { renameFile } from "./files.service.js";
import { deleteFile } from "./files.service.js";
export async function sendDirectoryItems(req, res, next){
	try{
	const path = req.url
	console.log(req.url);
	const items = await getDirectoryItems(path)
	console.log(items);
	res.json(items)
	}
	catch(err){
		res.status(404).json({"message": err.message})
		console.log("error from files.controller");
	}


}

export async function handleRenameFile(req, res, next){
	const path = req.url
	try{
		await renameFile(path, req.body.newName)
		res.json({"message": "success"})
	}
	catch(err){
		res.status(404).json({"message": "failed to Rename"})
	}
}

export async function handleDeleteFile(req, res, next){
	const path = req.url
	try{
		await deleteFile(path)
		res.json({"message": "success"})
	}
	catch(err){
		res.status(404).json({"message": "failed to Delete"})
	}
}