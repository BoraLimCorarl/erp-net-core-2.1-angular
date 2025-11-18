import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';

import {
    PhysicalCountServiceProxy, PhysicalCountDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, EntityDtoOfGuid, PhysicalCountSettingDto
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { AppConsts } from '../../../../shared/AppConsts';

@Component({
    selector: 'app-view-detail-physical-count',
    templateUrl: './view-detail.component.html',
    styleUrls: ['./view-detail.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewDetailPhysicalCountComponent extends PdfPreviewComponentBase implements OnInit {
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.delete);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.update);
    canPrint: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.print);
    canPdf: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.exportPdf) ;
    canExcel: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.importExcel);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.seePrice);
    model: PhysicalCountDetailOutput;
    loading: boolean;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;

    columnSetting: PhysicalCountSettingDto;

    constructor(injector: Injector,
        private _physicalCountService: PhysicalCountServiceProxy,
        private _route: ActivatedRoute,
        private _lockService : LockServiceProxy,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("ViewTransferOrders") + this.corarlApp);
    }

    ngOnInit() {
        this.model = new PhysicalCountDetailOutput();
        this.getDetail();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [12];
        this.getLockTransaction();
        this.getSetting();
    }

    getSetting() {

        this.loading = true;

        this._physicalCountService.getSetting()
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                if (result) this.columnSetting = result;
            });

    }

    getDetail(): void {
        this.loading = true;
        let id = this._route.snapshot.params['id'];
        this._physicalCountService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
            this.model = result;
        });
    }
    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._physicalCountService.delete(this.isConfirm, this.permissionLockId ,this._route.snapshot.params['id'])
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.backToPrevious();
            });
    }
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                     
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.date);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 3 &&
                        s.transactionNo == this.model.physicalCountNo
                    );

                if (days <= 0 && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                    return;
                }
            }
        }       
        this.removeData();
    }
    confirmPassword(event?: number){
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];      
        this.isConfirm = false;
    }

    delete(params : any): void {
        this.id = params.id;
        this.confirmModal.show(params);
    }


    close(form: NgForm): void {
        this.backToPrevious();
    }

    print() {
        this.primengTableHelper.isLoading = true;

        let input = new EntityDtoOfGuid();
        input.id = this.model.id;

        this._physicalCountService.print(input)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                this.showPreview(filePath);
            });
    }

    exportPdf() {
        this.primengTableHelper.isLoading = true;
        let input = new EntityDtoOfGuid();
        input.id = this.model.id;
        this._physicalCountService.exportPDF(input).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                let fileName = "PhysicalCount_" + moment().format("YYYY-MM-DD-HH-mm-ss") + ".pdf";
                this.downloadPdf(filePath, fileName);
            });
    }

    exportExcel() {
        this.primengTableHelper.isLoading = true;
        let input = new EntityDtoOfGuid();
        input.id = this.model.id;
        this._physicalCountService.exportExcel(input).pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(result => {
                window.location.href = AppConsts.remoteServiceBaseUrl + result.fileUrl;
            });
    }
}
