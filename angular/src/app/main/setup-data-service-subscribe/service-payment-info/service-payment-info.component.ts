import { Component, EventEmitter, Injector, Input, OnInit, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';

import { FileDto, SubscriptionPaymentServiceProxy, ServiceSubscriptionPaymentInput } from '@shared/service-proxies/service-proxies';


import { FileUploader, FileUploaderOptions, FileItem } from 'ng2-file-upload';
import { AppConsts } from '@shared/AppConsts';
import { TokenService } from 'abp-ng2-module/dist/src/auth/token.service';
import { IAjaxResponse } from 'abp-ng2-module/dist/src/abpHttpInterceptor';

@Component({
    selector: 'app-service-payment-info',
    templateUrl: './service-payment-info.component.html',
    styleUrls: ['./service-payment-info.component.css']
})
export class ServicePaymentInfoComponent extends AppComponentBase implements OnInit {
    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Input() price = 0;
    model: any;

    saving: boolean;

    public uploader: FileUploader;
    private _uploaderOptions: FileUploaderOptions = {};
    constructor(
        injector: Injector,
        private _tokenService: TokenService,
        private _subscriptionPaymentService: SubscriptionPaymentServiceProxy,
        private bsModalRef: BsModalRef,
    ) {
        super(injector);
    }

    ngOnInit() {
        this.initFileUploader();
    }

    public initFileUploader(): void {
        const URL = AppConsts.remoteServiceBaseUrl + '/File/UploadTempFile';
        this.uploader = new FileUploader(
            {
                url: URL,
                removeAfterUpload: false,
                autoUpload: true,
                allowedMimeType: ['image/png', 'image/jpg', 'image/jpeg', 'image/gif', 'image/bmp']
            });
        this._uploaderOptions.autoUpload = false;
        this._uploaderOptions.authToken = 'Bearer ' + this._tokenService.getToken();
        this._uploaderOptions.removeAfterUpload = true;
        this.uploader.onAfterAddingFile = (file) => {
            file.withCredentials = false;
        };

        this.uploader.onBuildItemForm = (fileItem: FileItem, form: any) => {
            form.append('FileType', fileItem.file.type);
            form.append('FileName', fileItem.file.name);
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
                this.uploadReceipt(fileDto);
            } else {
                this.message.error(resp.error.message);
                this.saving = false;
            }
        };

        this.uploader.setOptions(this._uploaderOptions);
    }

    public guid(): string {
        function s4() {
            return Math.floor((1 + Math.random()) * 0x10000)
                .toString(16)
                .substring(1);
        }
        return s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4();
    }

    close() {
        this.bsModalRef.hide();
    }

    onFileChange(e, f, fn) {
        var fileInput = f as HTMLInputElement;
        fn.innerHTML = fileInput.files && fileInput.files.length ? fileInput.files[0].name : 'Select File';
    }

    private uploadReceipt(file: FileDto) {

        let input = new ServiceSubscriptionPaymentInput();
        input.serviceId = this.model.serviceType;
        input.serviceName = this.model.serviceType == 1 ? this.l("SetupDataAndTrainingService") :
            this.model.serviceType == 2 ? this.l("SetupData") : this.l("TrainingService");
        input.description = this.model.description;
        input.receiptFileToken = file.fileToken;

        this._subscriptionPaymentService.sendTelegramService(input)
            .pipe(finalize(() => this.saving = false))
            .subscribe(s => {                
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
        });
    }

    upload() {
        this.saving = true;
        this.uploader.uploadAll();
    }
}
