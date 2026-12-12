import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export async function readFileText(file: File): Promise<string> {
    if(!file.name.toLowerCase().endsWith('.pdf')) return file.text();

    const task = pdfjs.getDocument({data: await file.arrayBuffer()});
    const pdf = await task.promise;
    const pages: string[] = [];

    for(let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        const content = await page.getTextContent();
        const text = content.items.map((item) =>
            'str' in item ? item.str + (item.hasEOL ? '\n' : '') : '').join('');
        pages.push(text);
    }

    await task.destroy();
    return pages.join('\n\n');
}