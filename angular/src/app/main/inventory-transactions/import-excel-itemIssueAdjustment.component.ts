import { Component, ViewChild, Injector, Output, OnInit, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AppComponentBase } from '@shared/common/app-component-base';

import { FileUploader, FileUploaderOptions, FileItem } from 'ng2-file-upload';
import { AppConsts } from '@shared/AppConsts';
import { TokenService } from 'abp-ng2-module/dist/src/auth/token.service';

import { FileDto, ItemReceiptAdjustmentServiceProxy, ItemIssueAdjustmentServiceProxy } from '@shared/service-proxies/service-proxies';
import { IAjaxResponse } from 'abp-ng2-module/dist/src/abpHttpInterceptor';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
const URL = AppConsts.remoteServiceBaseUrl + '/File/ImportExcelFile';
@Component({
    selector: 'import-excel-item-issue-adjustment-modal',
    templateUrl: './import-excel-itemIssueAdjustment.component.html'
})
export class ImportExcelItemIssueAdjustmentComponent extends AppComponentBase implements OnInit {

    @ViewChild('createModalAdjustment') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    public saving: boolean = false;
    public isSubmitted: boolean = false;
    private _uploaderOptions: FileUploaderOptions = {};
    public active: boolean;
    public hasBaseDropZoneOver: boolean = false;
    public hasAnotherDropZoneOver: boolean = false;
    public uploader: FileUploader;
    headerTitle = "";
    canExportItemIssueAdjustment: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.exportItemIssueAdjustment);


    constructor(
        injector: Injector,
        private _tokenService: TokenService,
        private _itemIssueAdjustomer: ItemIssueAdjustmentServiceProxy
    ) {
        super(injector);
    }

    public show() {
        this.modal.show();
        this.active = true;
        this.initFileUploader();
        this.headerTitle = this.l('ItemIssueAdjustment') + " " + this.l("Adjustment");
    }

    public onShown(): void {
        
    }

    public save(): void {
        this.saving = true;
        this.uploader.uploadAll();
    }

    public close(): void {
        this.modal.hide();
        this.reset();
    }

    public ngOnInit() {

    }
    
    public initFileUploader(): void {
        this.uploader = new FileUploader(
            {
                url: URL,
                removeAfterUpload: false,
                autoUpload: true,
                allowedMimeType: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel']
            });
        this._uploaderOptions.autoUpload = false;
        this._uploaderOptions.authToken = 'Bearer ' + this._tokenService.getToken();
        this._uploaderOptions.removeAfterUpload = true;
        this.uploader.onAfterAddingFile = (file) => {
            file.withCredentials = false;
        };

        this.uploader.onBuildItemForm = (fileItem: FileItem, form: any) => {
            form.append('FileType', fileItem.file.type);
            form.append('FileName', 'xlsx');
            form.append('FileToken', this.guid());
        };

        this.uploader.onSuccessItem = (item, response, status) => {
            const resp = <IAjaxResponse>JSON.parse(response);
            if (resp.success) {
                console.log(resp);
                let fileDto = new FileDto({
                    fileName: resp.result.fileName,
                    fileToken: resp.result.fileToken,
                    fileType: resp.result.fileExtension,
                    fileUrl: resp.result.fileUrl,
                    subFolder: ""
                });
                this.saveExcel(fileDto);
            } else {
                this.message.error(resp.error.message);
                this.saving = false;
            }
        };

        this.uploader.setOptions(this._uploaderOptions);
    }

    public reset() {
        this.isSubmitted = false;
        this.active = false;
    }

    public guid(): string {
        function s4() {
            return Math.floor((1 + Math.random()) * 0x10000)
                .toString(16)
                .substring(1);
        }
        return s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4();
    }

    private saveExcel(fileDto: FileDto) {
        if(this.hasAccountingFeature){
            this._itemIssueAdjustomer.importExcel(fileDto).pipe(finalize(() => this.saving = false)).subscribe(s => {
                console.log(s);
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            },
                err => {
                    this.saving = false;
                    this.resetInput();
                });
        }else{
            this._itemIssueAdjustomer.importExcelHasDefaultAccount(fileDto).pipe(finalize(() => this.saving = false)).subscribe(s => {
                console.log(s);
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            },
                err => {
                this.saving = false;
                this.resetInput();
            });
        }
        
    }

    resetInput() {
        this.uploader.cancelAll();
        let fileInput = document.getElementById('fileInput1') as HTMLInputElement;
        if (fileInput && fileInput.files.length) {
            fileInput.value = '';
        }

        let fileName = document.getElementById('fileName1') as HTMLDivElement;
        if (fileName) fileName.innerHTML = this.l('SelectTemplate');
    }

    onFileChange(e, f, fn) {
        var fileInput = f as HTMLInputElement;
        fn.innerHTML = fileInput.files && fileInput.files.length ? fileInput.files[0].name : 'Select File';

    }
    downloadTemplate(){
        this.saving = true;
        if(this.hasAccountingFeature){
            this._itemIssueAdjustomer.exportExcelTamplate()
            .pipe(finalize(() => this.saving = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }else{
            this._itemIssueAdjustomer.exportExcelTamplateHasDefaultAccount()
            .pipe(finalize(() => this.saving = false))
            .subscribe(t => {
                console.log(AppConsts.remoteServiceBaseUrl + t.fileUrl);
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
        }
        
    }
}


