import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    ItemIssueServiceProxy, CAddress as Address,
    EntityDtoOfGuid, ItemIssueDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import * as moment from 'moment';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { ViewItemBatchNoPopupComponent } from '../../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';
@Component({
    selector: 'app-view-itemissue',
    templateUrl: './view-itemissue.component.html',
    styleUrls: ['./view-itemissue.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewItemissueComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount) || this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.update) ||  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.delete) ||  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.delete);
    editConvertInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.editConvertInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.editConvertInvoice);
    showConvertInvoice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.showConvertInvoice) ||
        this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.showConvertInvoice);
    loading: boolean = false;
    model: ItemIssueDetailOutput;
    date: Date;
    orderDate: Date;
    invoiceDate: Date;
    entity: EntityDtoOfGuid;
    moreSetting: boolean = false;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    
    constructor(injector: Injector, 
        private _itemIssueService: ItemIssueServiceProxy,
        private titleService: Title,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute) {
        super(injector);
       
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.model = new ItemIssueDetailOutput();
        this.getDetail();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
        this.getLockTransaction();
    }
    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._itemIssueService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.model.itemIssueItems = x.itemIssueItems.map(i => {
                i.discountRate = i.discountRate * 100;
                return i;
            });
            this.date = this.toLocalDate(x.date);            
            if (x.invoiceNo) {
                this.invoiceDate = this.toLocalDate(x.invoiceDate);
            }
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            let newTitle = `${this.l("ViewOnDetail")} ${this.l("ItemIssue")} (${x.transactionTypeName})`;
            this.titleService.setTitle(newTitle + this.corarlApp);
        });
    }

    delete(params:any): void {
        this.id = params.id
        this.confirmModal.show(params);
    }


    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._itemIssueService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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
                        s.transactionNo == this.model.issueNo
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

    viewItemBatchNos(item) {
        let modalRef = this.modalService.show(
            ViewItemBatchNoPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: item,
                },
                ignoreBackdropClick: true,
            }
        );
    }

}
