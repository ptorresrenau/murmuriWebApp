import { v4 } from 'uuid';

export const photoNamer = (req: Express.Request, file: Express.Multer.File, callback: Function) => {
  //TODO: DEPENDE DE SI EL ID LO GENERAMOS AQUI O FUERA
  if (!file) return callback(new Error('File is empty'), false);

  const fileExtension = file.mimetype.split('/')[1];
  const fileName = `${v4()}.${fileExtension}`;

  callback(null, fileName);
};
