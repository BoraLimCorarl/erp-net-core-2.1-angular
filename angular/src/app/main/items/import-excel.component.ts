import { Component, ViewChild, Injector, Output, OnInit, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AppComponentBase } from '@shared/common/app-component-base';

import { FileUploader, FileUploaderOptions, FileItem } from 'ng2-file-upload';
import { AppConsts } from '@shared/AppConsts';
import { TokenService } from 'abp-ng2-module/dist/src/auth/token.service';

import { ChartOfAccountServiceProxy, FileDto, GetItemListInput, ItemServiceProxy } from '@shared/service-proxies/service-proxies';
import { IAjaxResponse } from 'abp-ng2-module/dist/src/abpHttpInterceptor';
import { finalize } from 'rxjs/operators';
import { error } from 'console';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
const URL = AppConsts.remoteServiceBaseUrl + '/File/ImportExcelFile';
@Component({
    selector: 'import-excel-item-modal',
    templateUrl: './import-excel.component.html'
})
export class ImportExcelItemComponent extends AppComponentBase implements OnInit {

    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    filter: GetItemListInput = new GetItemListInput();
    public saving: boolean = false;
    public isSubmitted: boolean = false;
    private _uploaderOptions: FileUploaderOptions = {};
    public active: boolean;
    public hasBaseDropZoneOver: boolean = false;
    public hasAnotherDropZoneOver: boolean = false;
    public uploader: FileUploader;
    canExport: boolean = this.permission.isGranted(PermissionName.tenant.setup.items.exportExcel);

    constructor(
        injector: Injector,
        private _tokenService: TokenService,
        private _item: ItemServiceProxy
    ) {
        super(injector);
    }

    public show(param : GetItemListInput) {
        this.modal.show();
        this.active = true;
        this.initFileUploader();
        this.filter = param;
    }

    public onShown(): void {
        
    }

    public save(): void {    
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
                    subFolder: null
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
        this.saving = true;
        if(this.hasAccountingFeature){
            this._item.importExcel(fileDto).pipe(finalize(() => this.saving = false)).subscribe(s => {
                console.log(s);
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            },
            error => {

                this.saving = false;
                this.resetInput();
              
            });
                // ex => {
                //     this.saving = false;
                // });
        }else{
            this._item.importExcelHasDefaultAccount(fileDto).pipe(finalize(() => this.saving = false)).subscribe(s => {
                console.log(s);
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            },
            error => {

                this.saving = false;
                this.resetInput();
              
            });
        }
       
    }


    resetInput(){
        this.uploader.cancelAll();
        let fileInput = document.getElementById('fileInput')  as HTMLInputElement;
        if(fileInput && fileInput.files.length){
            fileInput.value = '';
        } 

        let fileName = document.getElementById('fileName') as HTMLDivElement;
        if(fileName) fileName.innerHTML = this.l('SelectTemplate');
    }


    public  onFileChange(e, f, fn) {
        var fileInput = f as HTMLInputElement;
        fn.innerHTML = fileInput.files && fileInput.files.length ? fileInput.files[0].name : 'Select File';

    }
    downloadTemplateEdit() {
        this.primengTableHelper.isLoading = true;

        if(this.hasAccountingFeature){
            this.saving = true;
            this._item.exportExcelTemplate(this.filter)
                .pipe(finalize(() => this.saving = false))
                .subscribe(t => {             
                    window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
                });
        }
        else{
            this.saving = true;
            this._item.exportExcelHasDefaultAccountTemplate(this.filter)
                .pipe(finalize(() => this.saving = false))
                .subscribe(t => {             
                    window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
                });
        }
        
    }
}

