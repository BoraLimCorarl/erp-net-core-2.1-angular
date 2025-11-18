import { Component, Injector, Input, ViewChild} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ModalDirective } from 'ngx-bootstrap';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { PdfJsViewerComponent } from 'ng2-pdfjs-viewer';

@Component({
    selector: 'print-sale-order',
    templateUrl: './print-sale-order.component.html',
    styleUrls: ['./print-sale-order.component.css'],
   
})
export class PrintSaleOrderComponent extends AppComponentBase {
    @ViewChild('SaleOrderPrintForm') modal: ModalDirective;
    @ViewChild('pdfViewerAutoLoad') pdfViewerAutoLoad: PdfJsViewerComponent;
    display: boolean;
    _filePath: string;
    @Input("filePath")
    set filePath(value: string) {
        this._filePath = value;
    }
    constructor(injector: Injector, private http: HttpClient) {
        super(injector);
    }


    public show(file: string) {        
        this.display = true;
        this.downloadPDF(file);
    }

    private downloadPDF(file: string) {
        let url = file;
        this.downloadFile(url).subscribe(
            (res) => {
                this.pdfViewerAutoLoad.pdfSrc = res; // pdfSrc can be Blob or Uint8Array
                this.pdfViewerAutoLoad.refresh(); // Ask pdf viewer to load/refresh pdf
            }
        );
    }

    private downloadFile(url: string): Observable<any> {
        return this.http.get(url, { responseType: 'blob' })
            .pipe(
                map((result: any) => {
                        return result;
                    })
                );
    }

    close(): void {
        this.modal.hide();
    }

}
