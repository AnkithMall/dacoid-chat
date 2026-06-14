import 'multer';

declare global {
  namespace Express {
    interface Multer {
      File: {
        /** Field name specified in the form */
        fieldname: string;
        /** Original file name */
        originalname: string;
        /** Encoding type of the file */
        encoding: string;
        /** Mime type of the file */
        mimetype: string;
        /** Size of the file in bytes */
        size: number;
        /** Location of the file on the server */
        path: string;
        /** The name of the file within the destination */
        filename: string;
        /** A Buffer of the file if it's not stored to disk */
        buffer?: Buffer;
      };
    }
  }
}
