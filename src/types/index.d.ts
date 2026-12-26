declare module 'indexeddb-export-import' {
  interface IDBExportImportModule {
    exportToJsonString(
      idbDatabase: IDBDatabase,
      cb: (err: Error | null, jsonString: string) => void,
    ): void;
    importFromJsonString(
      idbDatabase: IDBDatabase,
      jsonString: string,
      cb: (err: Error | null) => void,
    ): void;
    clearDatabase(
      idbDatabase: IDBDatabase,
      cb: (err: Error | null) => void,
    ): void;
  }
  const IDBExportImport: IDBExportImportModule;
  export default IDBExportImport;
}
