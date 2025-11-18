import { Component, Injector, Output, OnInit, EventEmitter } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap';
import { AppComponentBase } from '@shared/common/app-component-base';

import { FileUploader, FileUploaderOptions, FileItem } from 'ng2-file-upload';
import { AppConsts } from '@shared/AppConsts';
import { TokenService } from 'abp-ng2-module/dist/src/auth/token.service';

import { FileDto, PhysicalCountServiceProxy, EntityDtoOfGuid } from '@shared/service-proxies/service-proxies';
import { IAjaxResponse } from 'abp-ng2-module/dist/src/abpHttpInterceptor';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
const URL = AppConsts.remoteServiceBaseUrl + '/File/ImportExcelFile';
@Component({
    selector: 'app-import-physical-count-item-popup',
    templateUrl: './import-physical-count-item-popup.component.html',
    styleUrls: ['./import-physical-count-item-popup.component.css']
})
export class ImportPhysicalCountItemPopupComponent extends AppComponentBase implements OnInit {

    @Output() modalSave: EventEmitter<any[]> = new EventEmitter<any[]>();

    public saving: boolean = false;
    public isSubmitted: boolean = false;
    private _uploaderOptions: FileUploaderOptions = {};
    public active: boolean;
    public hasBaseDropZoneOver: boolean = false;
    public hasAnotherDropZoneOver: boolean = false;
    public uploader: FileUploader;

    public id: any;

    canExportExcel: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.print);

    constructor(
        injector: Injector,
        private _tokenService: TokenService,
        private _service: PhysicalCountServiceProxy,
        private bsModalRef: BsModalRef
    ) {
        super(injector);
    }


    close() {
        this.bsModalRef.hide();
    }

    public save(): void {
        this.saving = true;
        this.uploader.uploadAll();
    }

    public ngOnInit() {
        this.initFileUploader();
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

    private saveExcel(file: FileDto) {
        this._service.importExcel(file)
            .pipe(finalize(() => this.saving = false))
            .subscribe(result => {
                //this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(result);
            },
            error => {

                this.saving = false;
                this.resetInput();

            });
    }

    resetInput() {
        this.uploader.cancelAll();
        let fileInput = document.getElementById('fileInput') as HTMLInputElement;
        if (fileInput && fileInput.files.length) {
            fileInput.value = '';
        }

        let fileName = document.getElementById('fileName') as HTMLDivElement;
        if (fileName) fileName.innerHTML = this.l('SelectTemplate');
    }


    public onFileChange(e, f, fn) {
        var fileInput = f as HTMLInputElement;
        fn.innerHTML = fileInput.files && fileInput.files.length ? fileInput.files[0].name : 'Select File';

    }

    exportExcel() {
        this.primengTableHelper.isLoading = true;

        let input = new EntityDtoOfGuid();
        input.id = this.id;

        this._service.exportExcel(input).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                window.location.href = AppConsts.remoteServiceBaseUrl + result.fileUrl;
            });
    }

}
