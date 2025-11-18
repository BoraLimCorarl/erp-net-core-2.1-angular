import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import { BankTransferServiceProxy, CreateBankTransferInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})

export class CreateBankTransferComponent extends AppComponentBase implements OnInit {

    model: CreateBankTransferInput;
    status: string = this.l("Publish");
    isSubmitted: boolean;
    saving: boolean;
    date: Date = new Date();
    isAutoSequence: boolean = false;
    fromLocationId: string;
    toLocationId: string;
    requireReference: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    
    constructor(injector: Injector,
        private _bankTransferService: BankTransferServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewBankTransfer") + this.corarlApp);
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [14];
        this.getLockTransaction();    
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.model.bankTransferFromAccountId
            && this.model.bankTransferToAccountId
            && this.toLocationId
            && this.fromLocationId
            && this.model.amount && requireReference
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }    
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == Number(this.fromLocationId) &&
                        s.permissionDate != undefined &&
                        orderDate.year() == s.permissionDate.year() &&
                        orderDate.month() == s.permissionDate.month() &&
                        orderDate.date() == s.permissionDate.date()
                    );

                if (days <= 0 && checks != undefined && checks.length) {
                    this.confirmPasswordModal.show(checks);

                    this.isValidate = true;
                    return;
                }
                else {
                    this.isValidate = false;
                }
            }
        }            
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

    fromLocationChange(id) {
        this.fromLocationId = id;
    }
    toLocationChange(id) {
        this.toLocationId = id;
    }
    updateStatus(status) {
        this.model.status = status;
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 13;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new CreateBankTransferInput();
        this.model.reference = "";
        this.model.status = 2;
        this.model.transferFromClassId = this.appSession.tenant.classId;
        this.model.transferToClassId = this.appSession.tenant.classId;

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.fromLocationId = this.appSession.tenant.defaultUserLocationId.toString();
            this.toLocationId = this.appSession.tenant.defaultUserLocationId.toString();
        } else if (this.appSession.tenant.locationId) {

            this.fromLocationId = this.appSession.tenant.locationId.toString();
            this.toLocationId = this.appSession.tenant.locationId.toString();
            
        }
    }

    getFromAccountId(id: string) {
        this.model.bankTransferFromAccountId = id;
    }

    getToAccountId(id: string) {
        this.model.bankTransferToAccountId = id;
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.model.bankTransferFromAccountId
            && this.model.bankTransferToAccountId
            && this.toLocationId
            && this.fromLocationId
            && this.model.amount && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.toLocationId = Number(this.toLocationId);
        this.model.fromLocationId = Number(this.fromLocationId);
        this.model.bankTransferDate = moment(this.toUTCDate(this.date));
        this._bankTransferService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }

    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }
}
