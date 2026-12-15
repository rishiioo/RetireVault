// documentsController.js
export const uploadDocument = async (req, res) => {
  res.json({ code: 'DOCUMENT_UPLOADED', data: {} });
};

export const downloadDocument = async (req, res) => {
  res.json({ code: 'DOCUMENT_DOWNLOAD', url: `/api/v1/documents/${req.params.id}/signed` });
};

export const listDocuments = async (req, res) => {
  res.json({ code: 'DOCUMENTS_LIST', data: [] });
};
