import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { WithdrawServiceProxy, EntityDtoOfGuid, WithdrawDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import * as moment from 'moment';
@Component({
    selector: 'app-withdraws',
    templateUrl: './withdraws.component.html',
    styleUrls: ['./withdraws.component.css'],
    animations: [appModuleAnimation()]
})
export class WithdrawsComponent extends AppComponentBase implements OnInit {
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.bank.withdraw.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.bank.withdraw.delete);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    loading: boolean = false;
    model: WithdrawDetailOutput;
    date: Date;
    billDate: Date;
    entity: EntityDtoOfGuid;
    moreSetting: boolean = false;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    constructor(injector: Injector,
        private _withdrawService: WithdrawServiceProxy,
        private _route: ActivatedRoute,
        private _lockService : LockServiceProxy,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("ViewWithdraw") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.model = new WithdrawDetailOutput();
        this.getDetail();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [13];
        this.getLockTransaction();
    }
    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._withdrawService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.date = this.toLocalDate(x.date);
        });
    }

    delete(params : any): void {
        this.confirmModal.show(params);
    }


    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._withdrawService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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
                        s.transactionNo == this.model.withdrawNo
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

    close(form: NgForm): void {
        this.backToPrevious();
    }

}
