import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ActivatedRoute } from '@angular/router';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { GeneralJournalServiceProxy, JournalDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy } from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';

@Component({
  selector: 'app-view-detail',
  templateUrl: './view-detail.component.html',
  styleUrls: ['./view-detail.component.css'],
  animations: [appModuleAnimation()]
})
export class ViewDetailComponent extends AppComponentBase implements OnInit {
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.accounting.generalJournal.delete);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.accounting.generalJournal.update);
    loading: boolean;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;

    model: JournalDetailOutput;

    permissionLockId: number;
    isConfirm : boolean = false;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    constructor(injector: Injector, 
        private _generalJournalService: GeneralJournalServiceProxy, 
        private _route: ActivatedRoute, 
        private titleService: Title,
        private _lockService : LockServiceProxy,) {
        super(injector);
        this.titleService.setTitle(this.l("ViewJournal") + this.corarlApp);
    }

    ngOnInit() {
        this.loading = true;
        this.model = new JournalDetailOutput();
        let id = this._route.snapshot.params['id'];
        this._generalJournalService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
            });
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [15];
        this.getLockTransaction();
    }

    delete(params : any): void {
        this.id = params.id
        this.confirmModal.show(params);
    }


    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._generalJournalService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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
                        s.transactionNo == this.model.journalNo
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

}
