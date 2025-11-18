import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    EntityDtoOfGuid, GetListFindLockInput, GetListLockOutput, LockServiceProxy,
    DeliveryScheduleServiceProxy,
    GetDetailDeliveryScheduleOutput
} from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
    selector: 'app-view-delivery-schedule',
    templateUrl: './view-delivery-schedule.component.html',
    styleUrls: ['./view-delivery-schedule.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewDeliveryScheduleComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent; 
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;

    permissionLockId: number;
    isConfirm : boolean = false;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    model: GetDetailDeliveryScheduleOutput;
    itemObj: any;
   
    index: number;
    initialDeliveryDate: Date;
    finalDeliveryDate: Date;
    item: any;
  
    entity: EntityDtoOfGuid;
    id : any;

    
   
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.delete);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.close);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.publish);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.void);
    
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,    
        private _deliveryScheduleService : DeliveryScheduleServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private _lockService : LockServiceProxy,
    ) {
        super(injector);
        this.titleService.setTitle(this.l("ViewDeliverySchedule") + this.corarlApp);
    }

    delete(params: any): void {
        this.id = params.id;
        this.confirmModal.show(params);
    }
    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.orderDate);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 3 &&
                        s.transactionNo == this.model.saleOrderNo
                    );

                if (days <= 0 && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                    return;
                }
            }
        }       
        this.removeData();
    }
    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._deliveryScheduleService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
        .subscribe((result) => {
            this.backToPrevious();           
        });
    }
    confirmPassword(event?: number){
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];
        this.isConfirm = false;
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

    ngOnInit() {
        this.initVariable();
        this.entity = new EntityDtoOfGuid();    
        this.getDetail();
        this.lockInput.transactionLockType = [5];
        this.getLockTransaction();
    }
 
    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
       
        this._deliveryScheduleService.getDetail(this.entity.id).subscribe(res => {
            this.model = res;
            this.model.items = res.items.map(x => {              
                return x;
            });
            this.initialDeliveryDate = new Date(res.initialDeliveryDate.toString());
            this.finalDeliveryDate = new Date(res.finalDeliveryDate.toString());
            this.loading = false; 
        });
    }
    private initVariable() {
        this.model = new GetDetailDeliveryScheduleOutput();      
        this.itemListsLock = new Array<GetListLockOutput>();
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    private reset(form: NgForm) {
        this.isSubmitted = false;
        form.reset();
        this.initVariable();
    }

    updateToPublish(params: any): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.deliveryNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._deliveryScheduleService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.backToPrevious();
                    });
                }
            }
        );
    }

    updateToClose(params: any) {
        this.message.confirm(
            this.l('CloseWarningMessage', params.deliveryNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._deliveryScheduleService.updateStatusToClose(this.entity).subscribe((result) => {
                        this.backToPrevious();
                    });
                }
            }
        );
    }

    updateToVoid(params: any) {
        this.message.confirm(
            this.l('VoidWarningMessage', params.deliveryNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._deliveryScheduleService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.backToPrevious();
                    });
                }
            }
        );
    }
}
