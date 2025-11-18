import { Component, OnInit, Injector, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import { GetDetailUserMember, UserGroupMemberDetail, UserGroupDetailOutput, CreateOrUpdateMemberGroupItemTamplate } from '@shared/service-proxies/service-proxies';
import { SaveTemplateOutputDto } from '@app/main/dto/saveTemplateOutputDto';
import { List } from 'lodash';

@Component({
    selector: 'save-template-popup',
    templateUrl: './save-template.component.html',
    styleUrls: ['./save-template.component.css'],
    animations: [appModuleAnimation()]
})
export class SaveTemplateComponent extends AppComponentBase implements OnInit {

    permissions = [{ id: 1, name: this.l('Read') }, { id: 2, name: this.l("ReadWrite") }];
    @ViewChild('saveTemplateModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    viewType: number = 1;
    templateName: string;
    active: boolean = false;
    saving: boolean = false;

    permissionReadWrite: number;
    isSubmitted: boolean;
    userObj = new GetDetailUserMember();
    userGroupObj = new UserGroupDetailOutput();
    itemListUsers: CreateOrUpdateMemberGroupItemTamplate[] = [];
    itemListUserGroup: CreateOrUpdateMemberGroupItemTamplate[] = [];
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        //@todo
    }
    selectedMember(params) {
        this.userObj = params.obj instanceof Object ? params.obj : null;
    }

    selectedUserGroup(params) {
        this.userGroupObj = params.obj instanceof Object ? params.obj : null;
    }

    public show(templateName?: string, viewType?: number, permissionReadWrite?: number, memberGroupItemTamplate?: CreateOrUpdateMemberGroupItemTamplate[]) {
        this.active = true;
        this.templateName = templateName;
        this.viewType = viewType ? viewType : 1;
        this.isSubmitted = false;
        if (this.viewType == 1) {
            this.permissionReadWrite = permissionReadWrite ? permissionReadWrite : 1;
        } else {
            this.permissionReadWrite = null;
        }

        if (this.viewType == 3 ) {
            this.itemListUsers = memberGroupItemTamplate;
        }
        if (this.viewType == 4)
        {
            this.itemListUserGroup = memberGroupItemTamplate;
        }
        this.modal.show();
    }

    addMember() {
        if (this.userObj && !this.userObj.userName) return;
        let checkExisting = this.checkIfExist(this.itemListUsers, "memberUserId", this.userObj.id);
        if (checkExisting.bool == true) return;
        let obj = CreateOrUpdateMemberGroupItemTamplate.fromJS({
            id: null,
            permissionReadWrite: 1,
            memberUser: this.userObj,
            memberUserId: this.userObj.id,
        });
        this.itemListUsers.push(obj);
    }

    handleChange(params) {
        if (this.viewType == 1) {

            this.permissionReadWrite = 1;
            this.itemListUsers = [];
            this.itemListUserGroup = [];

        }
        if (this.viewType == 2) {
            this.permissionReadWrite = null;
            this.itemListUsers = [];
            this.itemListUserGroup = [];

        }
        if (this.viewType == 3) {

            this.permissionReadWrite = null;
            this.itemListUserGroup = [];

        }
        if (this.viewType == 4) {

            this.itemListUsers = [];
            this.permissionReadWrite = null;

        }
    }
    addUserGroup() {
        if (this.userGroupObj && !this.userGroupObj.name) return;
        let checkExisting = this.checkIfExist(this.itemListUserGroup, "userGroupId", this.userGroupObj.id);
        if (checkExisting.bool == true) return;
        let obj = CreateOrUpdateMemberGroupItemTamplate.fromJS({
            id: null,
            permissionReadWrite: 1,
            userGroup: this.userGroupObj,
            userGroupId: this.userGroupObj.id,
        });
        this.itemListUserGroup.push(obj);
    }

    deleteAllItemUsers() {
        this.itemListUsers = [];
    }

    deleteAllItemUserGroup() {
        this.itemListUserGroup = [];
    }

    deleteItemUser(index: number) {
        this.itemListUsers.splice(index, 1);
    }

    deleteItemUserGroup(index: number) {
        this.itemListUserGroup.splice(index, 1);
    }
    public onShown(): void {
        //@todo for init form
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
    }

    onSubmit(form: NgForm) {
        this.isSubmitted = true;
        if (form.valid) {
            let obj = new SaveTemplateOutputDto({
                view: this.viewType,
                permissionReadWrite: this.permissionReadWrite,
                templateName: this.templateName,
                itemsList: this.itemListUserGroup && this.itemListUserGroup.length > 0
                    ? this.itemListUserGroup
                    : this.itemListUsers && this.itemListUsers.length > 0
                        ? this.itemListUsers
                        : []
            });
            this.modalSave.emit(obj);
            this.close(form);
        }
    }

}
