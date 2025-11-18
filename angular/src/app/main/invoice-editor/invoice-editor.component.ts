import { Component, OnInit, AfterViewInit, ViewChild, Injector, ViewEncapsulation, Output, EventEmitter } from '@angular/core';
import { AngularEditorConfig, AngularEditorComponent } from '@node_modules/@kolkov/angular-editor';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { InvoiceTemplateServiceProxy, DefaultTemplateOutput, InvoiceTemplateMapDto, VarriableDto, InvoiceTemplateDto, EntityDtoOfGuid, TransactionTypeSummaryOutput } from '@shared/service-proxies/service-proxies';
import { finalize } from '@node_modules/rxjs/operators';
import { AppConsts } from '../../../shared/AppConsts';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { SelectInvoiceTemplateComponent } from './select-invoice-template.component';
import { MapInvoiceTemplateComponent } from './map-invoice-template.component';
import { PermissionName } from '../../shared/common/auth/permission-name.component';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TokenService } from '@node_modules/abp-ng2-module/dist/src/auth/token.service';

export interface TemplateOption {
    pageSize: PageSize;   
    detailColumns: FieldProperty[];    
}

export interface PageSize {
    name: string;
    height: number;
    width: number;
    margin: number;
    unit: string;
}

export interface FieldProperty {
    field: string;    
    visible: boolean;
}

@Component({
    selector: 'app-invoice-editor',
    templateUrl: './invoice-editor.component.html',
    styleUrls: ['./invoice-editor.component.css'],
    animations: [appModuleAnimation()],
    encapsulation: ViewEncapsulation.None
})
export class InvoiceEditorComponent extends AppComponentBase implements OnInit, AfterViewInit {

    skipCount: number = 0;
    isActive: boolean | undefined;
    keyword: string | undefined;
    templateType: number | undefined;
    templateList: InvoiceTemplateDto[] = [];
    listTemplateTypes: any[];
   
    model: InvoiceTemplateDto;
    selectedModel: InvoiceTemplateDto;
    templateTypes: any[];
    selectedSaleTypes: any[];
 
    templateHtml: string;
    templateOption: TemplateOption;
    editorConfig: AngularEditorConfig;
    @ViewChild('editor') editor: AngularEditorComponent;
    varriables: VarriableDto[];
    @Output() varriableLoaded: EventEmitter<VarriableDto[]> = new EventEmitter<VarriableDto[]>();

    isLoading: boolean;
    isEditing: boolean = false;

    canCreate: boolean = this.isGranted(PermissionName.tenant.customers.invoiceTemplate.create);
    canEdit: boolean = this.isGranted(PermissionName.tenant.customers.invoiceTemplate.update);
    canDelete: boolean = this.isGranted(PermissionName.tenant.customers.invoiceTemplate.delete);
    canEnable: boolean = this.isGranted(PermissionName.tenant.customers.invoiceTemplate.enable);
    canDisable: boolean = this.isGranted(PermissionName.tenant.customers.invoiceTemplate.disable);

    constructor(injector: Injector,       
        private _modalService: BsModalService,
        private _service: InvoiceTemplateServiceProxy,
        private http: HttpClient,
        private _tokenService: TokenService
    ) {
        super(injector);
    }

    ngOnInit() {
        this.initEditorConfig();
        this.initTemplateOption();       
        this.initModel();
        
        this.getVarriables();
        this.getTemplateTypes();
        this.getList();
        this.templateType = 0;
    }

    private initModel() {
        this.model = new InvoiceTemplateDto();
        this.model.templateType = 0;
        this.templateHtml = "";
        this.selectedSaleTypes = [];
    }

    private initTemplateOption() {
        this.templateOption = {
            pageSize: { name: 'A4', height: 29.7, width: 21, margin: 1, unit: 'cm' },          
            detailColumns: [
                { field: 'column1', visible: true },
                { field: 'column2', visible: true },
                { field: 'column3', visible: true },
                { field: 'column4', visible: false },
                { field: 'column5', visible: true },
                { field: 'column6', visible: true },
                { field: 'column7', visible: true },
                { field: 'column8', visible: true }
            ]
        };
    }

    initEditorConfig() {
        this.editorConfig = {
            editable: this.isEditing,
            spellcheck: true,
            sanitize: false,
            translate: 'no',
            showToolbar: true,
            fonts: [
                { class: 'arial', name: 'Arial' },
                { class: 'times-new-roman', name: 'Times New Roman' },
                { class: 'calibri', name: 'Calibri' },
                { class: 'comic-sans-ms', name: 'Comic Sans MS' },
                { class: 'battambang', name: 'Battambang' },
                { class: 'khmer-os-battambang', name: 'Khmer OS Battambang' },  
                { class: 'moul', name: 'Moul' },               
                { class: 'khmer-os-muol-light', name: 'Khmer OS Muol Light' },
                { class: 'khmer', name: 'Khmer' },                
                { class: 'khmer-os', name: 'Khmer OS' }
            ],
            //uploadUrl: 'v1/images',
            customClasses: [],
        };
    }

    private getTemplateTypes() {
        this.templateTypes = [{ label: this.l('Invoice'), value: 0 }, { label: this.l('SaleOrder'), value: 1 }];
        this.listTemplateTypes = [{ label: this.l('All'), value: -1 }, { label: this.l('Invoice'), value: 0 }, { label: this.l('SaleOrder'), value: 1 }];
    }

    private getVarriables() {
        this.isLoading = true;
        this._service.getTemplateVarriables()
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe(result => {
                this.varriables = result.items;
                this.varriableLoaded.emit(this.varriables);
            });
    }

    onListTemplateTypeChange(event?: number) {
        this.templateType = event;
        this.getList();
    }

    onStatusChange(event?: boolean) {       
        this.getList();
    }

    onPageChange(event: any) {
        this.maxResultCount = event.rows;
        this.skipCount = event.first;
        this.getList();
    }

    getList() {
        this.isLoading = true;        
        this._service.getList(this.templateType == -1 ? undefined : this.templateType, this.isActive, this.keyword, undefined, this.maxResultCount, this.skipCount)
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe(result => {
                this.templateList = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
            });
    }

    ngAfterViewInit() {
        this.initEditor();
    }

    initEditor() {
        let editorSelector = this.editor.id && this.editor.id !== '' ? `#${this.editor.id} .angular-editor` : `.angular-editor`;
        let editorContainerElement = document.querySelector(editorSelector) as HTMLDivElement;
        if (!editorContainerElement) return;

        let editorWrapper = this.editor.editorWrapper.nativeElement as HTMLDivElement;
        editorWrapper.style.width = 'calc(' + this.templateOption.pageSize.width + this.templateOption.pageSize.unit + ' + 2px)';
        editorWrapper.style.padding = this.templateOption.pageSize.margin + this.templateOption.pageSize.unit;        

        let editorElement = this.editor.textArea.nativeElement as HTMLDivElement;  
        editorElement.style.minHeight = (this.templateOption.pageSize.height - this.templateOption.pageSize.margin * 2) + this.templateOption.pageSize.unit;
        editorElement.onfocus = e => { editorWrapper.classList.add('focus'); }
        editorElement.onblur = e => { editorWrapper.classList.remove('focus'); }

        //hide image and video
        let imageButton = editorContainerElement.querySelector('#insertImage-editor') as HTMLButtonElement;
        if (imageButton) imageButton.outerHTML = "";
        let videoButton = editorContainerElement.querySelector('#insertVideo-editor') as HTMLButtonElement;
        if (videoButton) videoButton.outerHTML = "";
        this.editor.togglePlaceholder(false);

        //overrid custom class
        this.varriableLoaded.subscribe(varriables => {            
            let customSelect = editorContainerElement.querySelector('.select-custom-style') as HTMLSelectElement;
            if (customSelect) {
                let options = `<option value="-1" selected="selected">Varriables</option>`;
                varriables.map(g => {
                    options += `\r\n<optgroup label="${g.group}">`;
                    g.items.map(i => {
                        options += `\r\n\t<option value="${i}">${i}</option>`;
                    });
                    options += `\r\n</optgroup>`;
                });
                customSelect.title = "Varriables"
                customSelect.innerHTML = options;
                customSelect.onchange = e => { this.insertAtCaret(customSelect.value); customSelect.value = '-1'; };
            }
        });

        //add custom button
        let toolbarContainer = editorContainerElement.querySelector('.angular-editor-toolbar') as HTMLDivElement;

        let btnTemplate = document.createElement('button');
        btnTemplate.id = 'btnTemplate';
        btnTemplate.classList.add('angular-editor-button');
        btnTemplate.tabIndex = -1;
        btnTemplate.title = this.l('Template');
        btnTemplate.innerHTML = `<i class="fa fa-file-invoice"></i> ${this.l("Template")}`;
        btnTemplate.onclick = e => { this.showChooseTemplate(); }
        btnTemplate.setAttribute(toolbarContainer.attributes.item(0).name, "");

        let templateContainer = document.createElement('div');
        templateContainer.classList.add('angular-editor-toolbar-set');
        templateContainer.setAttribute(toolbarContainer.attributes.item(0).name, "");
        templateContainer.appendChild(btnTemplate);

        toolbarContainer.appendChild(templateContainer);

        let btnPreview = document.createElement('button');
        btnPreview.id = 'btnPreview';
        btnPreview.classList.add('angular-editor-button');
        btnPreview.tabIndex = -1;
        btnPreview.title = this.l('Preview');
        btnPreview.innerHTML = `<i class="fa fa-eye" ></i> ${this.l("Preview")}`;
        btnPreview.onclick = e => { this.showPreview(this.templateHtml); }
        btnPreview.setAttribute(toolbarContainer.attributes.item(0).name, "");

        let previewContainer = document.createElement('div');
        previewContainer.classList.add('angular-editor-toolbar-set');
        previewContainer.setAttribute(toolbarContainer.attributes.item(0).name, "");
        previewContainer.appendChild(btnPreview);
        
        toolbarContainer.appendChild(previewContainer);


        let btnDetail = document.createElement('button');
        btnDetail.id = 'btnDetail';
        btnDetail.classList.add('angular-editor-button');
        btnDetail.tabIndex = -1;
        btnDetail.title = this.l('InsertDetail');
        btnDetail.innerHTML = `<i class="icon-table"></i> ${this.l("InsertDetail")}`;
        btnDetail.onclick = e => {
            this.model.showDetail = !this.model.showDetail;
            this.onDetailChange();
        }
        btnDetail.setAttribute(toolbarContainer.attributes.item(0).name, "");

        let detailContainer = document.createElement('div');
        detailContainer.classList.add('angular-editor-toolbar-set');
        detailContainer.setAttribute(toolbarContainer.attributes.item(0).name, "");
        detailContainer.appendChild(btnDetail);

        let btnColumnContainer = document.getElementById("btnColumns-container");
        if (btnColumnContainer) {
            let btnColumns = btnColumnContainer.querySelector("button");
            btnColumns.setAttribute(toolbarContainer.attributes.item(0).name, "");
            detailContainer.appendChild(btnColumnContainer);
        }

        toolbarContainer.appendChild(detailContainer);

        let btnSummary = document.createElement('button');
        btnSummary.id = 'btnSummary';
        btnSummary.classList.add('angular-editor-button');
        btnSummary.tabIndex = -1;
        btnSummary.title = this.l('InsertSummary');
        btnSummary.innerHTML = `<i class="icon-list-alt"></i> ${this.l("InsertSummary")}`;
        btnSummary.onclick = e => {
            this.model.showSummary = !this.model.showSummary;
            this.onSummaryChange();
        }
        btnSummary.setAttribute(toolbarContainer.attributes.item(0).name, "");

        let summaryContainer = document.createElement('div');
        summaryContainer.classList.add('angular-editor-toolbar-set');
        summaryContainer.setAttribute(toolbarContainer.attributes.item(0).name, "");
        summaryContainer.appendChild(btnSummary);

        toolbarContainer.appendChild(summaryContainer);


        //show hide tool bar
        toolbarContainer.style.display = this.isEditing ? '' : 'none';
    }

    private embedEditoFonts(htmlContent: string) {
        let doc = this.toDocument(htmlContent);

        let khmerFontLink = AppConsts.appBaseUrl + "/assets/fonts/editor-fonts.css";
        let link = doc.querySelector(`link[href="${khmerFontLink}"]`);
        if (!link) {
            link = doc.createElement('link');
            link.setAttribute('rel', "stylesheet");
            link.setAttribute("href", khmerFontLink);

            let utf8 = doc.querySelector('meta[charset="utf-8"]');
            if (utf8) {
                let enter = doc.createTextNode("\r\n\t");
                utf8.parentNode.insertBefore(enter, utf8.nextSibling);
                utf8.parentNode.insertBefore(link, enter.nextSibling);
            }
        }

        return this.toHtml(doc);       
    }

    showPreview(htmlContent: string) {
        if (!htmlContent || htmlContent == "") return;

        htmlContent = this.embedUtf8(htmlContent);
        htmlContent = this.embedEditoFonts(htmlContent);

        let content = this.addRows(htmlContent);
        var blob = new Blob([content], { type: 'text/html;charset=UTF-8'});
        var url = URL.createObjectURL(blob);
        var w = window.open(url);
        w.onload = e => { setTimeout(() => { w.print(); w.close(); }, 900) };
    }

    onModelChange(event) {
        this.initTemplateOptionFromContent(this.templateHtml);
    }

    onSummaryChange() {
        let doc = this.toDocument(this.templateHtml);

        let summary = doc.getElementById('payment-summary');
        if (summary) {
            summary.style.display = this.model.showSummary ? '' : 'none';
            this.templateHtml = this.toHtml(doc);
        }
        else
        {
            this.isLoading = true;
            this._service.getPaymentSummaryTemplateHtml('')
                .pipe(finalize(() => { this.isLoading = false; }))
                .subscribe(result => {
                    let doc = this.toDocument(result.html);
                    this.insertAtCaret(doc.body.firstChild as HTMLElement);
                })
        }

        this.initSummaryFromContent(this.templateHtml);
    }

    onDetailChange() {
        let doc = this.toDocument(this.templateHtml);

        let table = doc.getElementById('detail-table');
        if (table) {
            table.style.display = this.model.showDetail ? '' : 'none';
            this.templateHtml = this.toHtml(doc);
        }
        else {
            this.isLoading = true;
            this._service.getDetailTemplateHtml('')
                .pipe(finalize(() => { this.isLoading = false; }))
                .subscribe(result => {
                    let doc = this.toDocument(result.html);
                    this.insertAtCaret(doc.body.firstChild as HTMLElement);
                })
        }

        this.initDetailFromContent(this.templateHtml);
    }

    onDetailColumnsChange(col: FieldProperty) {
        if (!this.templateHtml) return;

        let doc = this.toDocument(this.templateHtml);

        let fieldHeader = doc.getElementById(col.field) as HTMLElement;
        if (fieldHeader) {
            fieldHeader.style.display = col.visible ? '' : 'none';
        }

        let fieldBody = doc.querySelector(`[${col.field}]`) as HTMLElement;
        if (fieldBody) {
            fieldBody.style.display = col.visible ? '' : 'none';
        }
       
        let footer = doc.getElementById("footer-column1") as HTMLTableCellElement;
        if (footer) {
            let visibleCols = this.templateOption.detailColumns.filter(f => f.visible);
            footer.colSpan = visibleCols.length > 3 ? visibleCols.length - 3 : 1;
        }

        this.templateHtml = this.toHtml(doc);
    }

    private addRows(htmlContent: string): string {
        if (!htmlContent) return;

        let doc = this.toDocument(htmlContent);
        let row = doc.querySelector('[detail-body-row]');
        if (row) {
            let rowContent = row.outerHTML;
            let newContent = '';
            for (let i = 1; i <= 51; i++) {                    
                newContent += rowContent
                    .split("@No").join(`${i}`)
                    .split("@ItemCode").join(`ITM-C${i}`)
                    .split("@ItemName").join(`Item-${i}`)
                    .split("@Description").join(`Desc-${i}`)
                    .split("@Qty").join('10')
                    .split("@UnitPrice").join("$15.00")
                    .split("@DiscountRate").join("0")
                    .split("@LineTotal").join("$150.00")
                    + "\r\n\t\t\t";
            }
            row.outerHTML = newContent;
            return this.toHtml(doc);
        }
    }

    showChooseTemplate() {
        let modalRef = this._modalService.show(
            SelectInvoiceTemplateComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: { selectedTemplateType: this.model.templateType },
                ignoreBackdropClick: true,                
            }
        );

        modalRef.content.onView.subscribe((template: DefaultTemplateOutput) => {
            this.getDefaultTemplate(template, result => {
                this.showPreview(result);
            })
        });

        modalRef.content.onUse.subscribe((template: DefaultTemplateOutput) => {
            this.getDefaultTemplate(template, result => {                
                this.templateHtml = result;
                this.model.templateType = +template.templateType; 
                this.initTemplateOptionFromContent(result);
                this.onTemplateTypeChange(this.model.templateType);
            })
        });
    }

    private initTemplateOptionFromContent(htmlContent: string) {
        this.initSummaryFromContent(htmlContent);
        this.initDetailFromContent(htmlContent);
    }

    private initSummaryFromContent(htmlContent: string) {
        let doc = this.toDocument(htmlContent);

        let summary = doc.getElementById('payment-summary');
        this.model.showSummary = summary != null && summary != undefined && summary.style.display != 'none';

        let btnSummary = document.getElementById('btnSummary');
        if (btnSummary) btnSummary.classList.toggle('active', this.model.showSummary);
    }

    private initDetailFromContent(htmlContent: string) {
        let doc = this.toDocument(htmlContent);

        let detail = doc.getElementById('detail-table') as HTMLTableElement;
        this.model.showDetail = detail != null && detail != undefined && detail.style.display != 'none';

        let btnDetail = document.getElementById('btnDetail');
        if (btnDetail) btnDetail.classList.toggle('active', this.model.showDetail);

        if (detail) {
            let ths = detail.rows.item(0).cells;
            let cols = this.templateOption.detailColumns;
            for (let i = 0; i < ths.length; i++) {
                let header = ths[i];
                let col = cols.find(f => f.field == header.id);
                if (col) col.visible = header.style.display != 'none';
            }
        }
    }

    getDefaultTemplate(template: DefaultTemplateOutput, call_back: (html: string) => void) {
        this.isLoading = true;
        this._service.getTemplateHtml(template.fileName)
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe((result) => {
                if (result) {
                    call_back(result.html);
                }
            });
    }

    private toDocument(html: string): Document { return new DOMParser().parseFromString(html, "text/html"); }
    private toHtml(doc: Document): string { return doc.documentElement.outerHTML; }

    private insertAtCaret(value: string | HTMLElement) {

        if (!value || value === '' || value === '-1') return;

        if (typeof value === 'string') {
            document.execCommand("insertText", true, value);
        }
        else {
            document.execCommand("insertHTML", true, value.outerHTML);
        }

        //var sel, range;
        //if (window.getSelection) {
        //    sel = window.getSelection();
        //    if (sel.getRangeAt && sel.rangeCount) {
        //        range = sel.getRangeAt(0);
        //        range.deleteContents();
        //        if (typeof text === 'string') {
        //            range.insertNode(document.createTextNode(text));
        //        }
        //        else {
        //            range.insertNode(text);
        //        }
        //    }
        //}
        //else if (document['selection'] && document['selection'].createRange) {
        //    document['selection'].createRange().text = text;
        //}

    }


    showCreate(showChoose?: boolean) {
        let templateType = this.model.templateType;
        this.initModel();
        this.model.templateType = templateType;

        if (showChoose) this.showChooseTemplate();
        this.showEditor(true);
    }

    cancel() {
        this.showEditor(false);
        this.initModel();
        this.selectedModel = undefined;
    }

    private showEditor(value: boolean) {
        this.isEditing = value;
       
        let editorSelector = this.editor.id && this.editor.id !== '' ? `#${this.editor.id} .angular-editor` : `.angular-editor`;
        let editorContainerElement = document.querySelector(editorSelector) as HTMLDivElement;
        if (editorContainerElement) {
            let editorElement = this.editor.textArea.nativeElement as HTMLDivElement;
            editorElement.contentEditable = value ? 'true' : 'false';

            let toolbarContainer = editorContainerElement.querySelector('.angular-editor-toolbar') as HTMLDivElement;
            if (toolbarContainer) toolbarContainer.style.display = value ? '' : 'none';
        }        
    }

    enableTemplate(template: InvoiceTemplateDto) {
        this.selectedModel = template;

        this.message.confirm(this.l("AreYouSureTo", this.l("Enable")), this.l("Enable"), result => {
            if (result) {
                this.isLoading = true;
                let input = new EntityDtoOfGuid({ id: template.id });
                this._service.enable(input)
                    .pipe(finalize(() => { this.isLoading = false; }))
                    .subscribe(result => {
                        this.notify.success("SavedSuccessfully");
                        this.getList();
                    });
            }
        });
        
    }

    disableTemplate(template: InvoiceTemplateDto) {
        this.selectedModel = template;

        this.message.confirm(this.l("AreYouSureTo", this.l("Disable")), this.l("Disable"), result => {
            if (result) {
                this.isLoading = true;
                let input = new EntityDtoOfGuid({ id: template.id });
                this._service.disable(input)
                    .pipe(finalize(() => { this.isLoading = false; }))
                    .subscribe(result => {
                        this.notify.success("SavedSuccessfully");
                        this.getList();
                    });
            }
        });
    }

    deleteTemplate(template: InvoiceTemplateDto) {
        this.selectedModel = template;
        this.message.confirm(this.l("AreYouSureTo", this.l("Delete")), this.l("Delete"), result => {
            if (result) {
                this.isLoading = true;
                this._service.delete(template.id)
                    .pipe(finalize(() => { this.isLoading = false; }))
                    .subscribe(result => {
                        this.notify.success("SavedSuccessfully");
                        this.getList();
                        this.selectedModel = undefined;
                        this.initModel();
                    });
            }
        });
    }

    dupplicateTemplate(template: InvoiceTemplateDto) {
        this.selectedModel = template;

        this.getDetail(template.id, result => {
            this.model = result;
            this.model.id = undefined;
            this.model.galleryId = undefined;
            this.model.name = result.name + " Copy";
            this.templateOption = JSON.parse(result.templateOption);

            this.downloadTemplateHtml(template.galleryId, result => {
                this.onTemplateOptionChange(this.templateOption);
                this.showEditor(true);
            });
        });
    }

    editTemplate(template: InvoiceTemplateDto) {
        this.selectedModel = template;

        this.getDetail(template.id, result => {
            this.model = result;
            this.templateOption = JSON.parse(result.templateOption);

            this.downloadTemplateHtml(template.galleryId, result => {
                this.onTemplateOptionChange(this.templateOption);
                this.showEditor(true);
            });
        });
    }

    viewTemplate(template: InvoiceTemplateDto) {
        this.selectedModel = template;

        this.getDetail(template.id, result => {
            this.model = result;
            this.templateOption = JSON.parse(result.templateOption);

            this.downloadTemplateHtml(template.galleryId, result => {
                this.onTemplateOptionChange(this.templateOption);
            });
        });
    }

    private getDetail(templateId: string, onSuccess?: (result: InvoiceTemplateDto) => void) {
        this.isLoading = true;
        this._service.getDetail(templateId)
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe(result => {

                this.selectedSaleTypes = !result.saleTypes ? [] : result.saleTypes.map(s => s.id);

                if (onSuccess) onSuccess(result);
            });
    }

    private downloadTemplateHtml(galleryId: string, onSuccess?: (result: string) => void) {
        this.isLoading = true;
        this.http.get(
            this.getTemplateDownloadUrl(galleryId),
            {
                headers: { 'Authorization': `Bearer ${this._tokenService.getToken()}` },
                responseType: 'text'
            })
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe((response: any) => {
                this.templateHtml = response;               
                if (onSuccess) onSuccess(response);
            },
            err => {
                this.message.error(err.message);
            });
    }

    private onTemplateOptionChange(option: TemplateOption) {
        //TODO: change page setup from option

        //reset custom button properties
        this.initTemplateOptionFromContent(this.templateHtml);
    }

    onTemplateTypeChange(type: number) {

        let btnSummary = document.getElementById('btnSummary');
        if (btnSummary) {
            if (type == 0) btnSummary.removeAttribute('disabled');
            else btnSummary.setAttribute('disabled', 'true');
        }

        let doc = this.toDocument(this.templateHtml);
        let summary = doc.getElementById('payment-summary');
        if (summary) {
            summary.style.display = type == 0 ? '' : 'none';
            this.templateHtml = this.toHtml(doc);
        }
    }

    private embedUtf8(htmlContent: string): string {
        if (!htmlContent || htmlContent == "") return htmlContent;

        let doc = this.toDocument(htmlContent);
        let utf8 = doc.querySelector('meta[charset="utf-8"]');
        if (!utf8) {
            let enter = doc.createTextNode("\r\n\t");
            doc.head.insertBefore(enter, doc.head.firstChild);

            utf8 = doc.createElement("meta");
            utf8.setAttribute('charset', 'utf-8');
            doc.head.insertBefore(utf8, enter.nextSibling);
        }

        let defaultStyle = doc.getElementById('default-style');
        if (!defaultStyle) {
            let enter = doc.createTextNode("\r\n\t");
            doc.head.insertBefore(enter, utf8.nextSibling);

            defaultStyle = doc.createElement("style");
            defaultStyle.id = 'default-style';
            defaultStyle.innerHTML = "\r\n\t\tbody {font-family: Battambang; font-size: 14px;}\r\n\t";
            doc.head.insertBefore(defaultStyle, enter.nextSibling);
        }

        return this.toHtml(doc);
    }

    save() {
        if (!this.templateHtml || this.templateHtml == '') {
            this.message.error(this.l("PleaseEnter", this.l("Template")));
            return;
        }
        this.templateHtml = this.embedUtf8(this.templateHtml);
        this.model.templateOption = JSON.stringify(this.templateOption);
        this.model.saleTypes =
            !this.selectedSaleTypes ? [] :
            this.selectedSaleTypes.map(s => TransactionTypeSummaryOutput.fromJS({ id: s, transactionTypeName: "" }));

        this.uploadTemplate(this.templateHtml, this.model.name, result => {
            this.notify.success(this.l("SavedSuccessfully"));
            this.model.galleryId = result.galleryId;
            this.saveTeplate();
        });             
    }

    saveTeplate() {
       
        this.isLoading = true;
        if (this.model.id && this.model.id != '') {
            this._service.update(this.model)
                .pipe(finalize(() => { this.isLoading = false; }))
                .subscribe(result => {
                    this.notify.success(this.l('SavedSuccessfully'));
                    this.showEditor(false);
                    this.initModel();
                    this.getList();
                });
        }
        else {
            this._service.create(this.model)
                .pipe(finalize(() => { this.isLoading = false; }))
                .subscribe(result => {
                    this.notify.success(this.l('SavedSuccessfully'));
                    this.showEditor(false);
                    this.initModel();
                    this.getList();
                });
        }
    }
        

    uploadTemplate(template: string, templateName: string, onSuccess?: (result: any) => void) {

        const blob = new Blob([template], { type: "text/html;charset=utf-8" });
        const file = new File([blob], `${templateName.split(" ").join("_")}.html`, { type: "text/html" });

        const formData = new FormData();
        formData.append('file', file);
        formData.append('fileType', file.type);
        formData.append('fileName', file.name);
        formData.append('uploadFrom', "1");
        
        const url = AppConsts.remoteServiceBaseUrl + "/Gallery/Upload";
        const options = {
            headers: new HttpHeaders({
                'Authorization': `Bearer ${this._tokenService.getToken()}`
            }),
        }

        this.isLoading = true;
        this.http.post(url, formData, options,)
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe((response: any) => {
                if (response.success) {
                    if (onSuccess) onSuccess(response.result);
                } 
            },
            err => {
                this.message.error(err.message);
            });
    }

    private getTemplateDownloadUrl(galleryId: string) {
        return AppConsts.remoteServiceBaseUrl + "/Gallery/Index?id=" + galleryId;
    }

    downloadTemplate(template: InvoiceTemplateDto) {
        //window.open(this.getTemplateDownloadUrl(template.galleryId));
        this.isLoading = true;
        this.http.get(
            this.getTemplateDownloadUrl(template.galleryId),
            {
                headers: { 'Authorization': `Bearer ${this._tokenService.getToken()}` },
                responseType: 'blob'
            })
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe((response: Blob) => {
                let objectUrl = window.URL.createObjectURL(response);
                let anchor = document.createElement("a");
                anchor.href = objectUrl;
                anchor.download = template.name.split(' ').join("_") + '.html';
                anchor.click();
            },
            err => {
                this.message.error(err.message);
            });
    }

}
