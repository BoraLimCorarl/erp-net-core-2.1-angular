import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { UserGroupServiceProxy, CreateUserGroupInput, GetDetailUserMember, CreateOrUpdateUserGroupMemberInput, ChartAccountDetailOutput, UserGroupMemberDetail } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-create-user-groups-modal',
    templateUrl: './create-user-groups-modal.component.html',
    styleUrls: ['./create-user-groups-modal.component.css']

})
export class CreateUserGroupsModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateUserGroupInput;
    itemList: UserGroupMemberDetail[] = [];
    userObj = new GetDetailUserMember();
    itemObj: any;
    constructor(
        injector: Injector,
        private _userGroupService: UserGroupServiceProxy
    ) {
        super(injector);
    }


    public ngOnInit() {
        this.model = new CreateUserGroupInput();
        this.userObj = new GetDetailUserMember();
    }

    public show() {
        this.active = true;
        this.deleteAllItem();
        this.modal.show();
    }

    public onShown(): void {
        // $(this.nameInput.nativeElement).focus();
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.userGroupMember = this.itemList.map(x => {
            let obj = CreateOrUpdateUserGroupMemberInput.fromJS({
                memberId: x.memberId
            });
            return obj;
        });
        this._userGroupService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }
   

    private close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }
    
    private onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    selectedMember(params) {
        this.userObj = params.obj instanceof Object ? params.obj : null;
    }

    addMember() {
        if (this.userObj && !this.userObj.userName) return;
        let checkExisting = this.checkIfExist(this.itemList, "memberId", this.userObj.id);
        if (checkExisting.bool == true) return;
        let obj = UserGroupMemberDetail.fromJS({
            id: null,
            memberId: this.userObj.id,
            member: this.userObj
        });     
        this.itemList.push(obj);       
    }
    deleteAllItem() {
        this.itemList = [];       
    }
    deleteItem(index: number) {
        this.itemList.splice(index, 1);
    }
    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateUserGroupInput();
        this.isSubmitted = false;
        this.parentLocation = false;
        this.deleteAllItem();
    }


}
