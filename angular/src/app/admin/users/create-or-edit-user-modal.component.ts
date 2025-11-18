import { AfterViewChecked, Component, ElementRef, EventEmitter, Injector, Output, ViewChild } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase, GalleryComponentBase } from '@shared/common/app-component-base';
import { CreateOrUpdateUserInput, OrganizationUnitDto, PasswordComplexitySetting, ProfileServiceProxy, UserEditDto, UserRoleDto, UserServiceProxy, UserGroupItems, VendorTypeMemberDto, CustomerTypeMemberDto } from '@shared/service-proxies/service-proxies';
import { BsModalService, ModalDirective } from 'ngx-bootstrap';
import { IOrganizationUnitsTreeComponentData, OrganizationUnitsTreeComponent } from '../shared/organization-unit-tree.component';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { AbpSessionService } from 'abp-ng2-module/dist/src/session/abp-session.service';
import { MessageConfirmComponent } from '@app/main/locations/message-confirm/message-confirm.component';

@Component({
    selector: 'createOrEditUserModal',
    templateUrl: './create-or-edit-user-modal.component.html',
    styles: [`.user-edit-dialog-profile-image {
             margin-bottom: 20px;
        }`
    ]
})
export class CreateOrEditUserModalComponent extends GalleryComponentBase {

    @ViewChild('createOrEditModal') modal: ModalDirective;
    @ViewChild('organizationUnitTree') organizationUnitTree: OrganizationUnitsTreeComponent;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    blankItemImageUrl  = AppConsts.appBaseUrl + '/assets/common/images/default-profile-picture.png';
    active = false;
    saving = false;
    canChangeUserName = true;
    isTwoFactorEnabled: boolean = this.setting.getBoolean('Abp.Zero.UserManagement.TwoFactorLogin.IsEnabled');
    isLockoutEnabled: boolean = this.setting.getBoolean('Abp.Zero.UserManagement.UserLockOut.IsEnabled');
    passwordComplexitySetting: PasswordComplexitySetting = new PasswordComplexitySetting();
    useEmail: boolean = false;
    user: UserEditDto = new UserEditDto();
    roles: UserRoleDto[];
    userGroups: UserGroupItems[] = [];
    vendorTypeMemebers: VendorTypeMemberDto[] = [];
    customerTypeMemebers: CustomerTypeMemberDto[] = [];
    selectedVendorType: any;
    selectedCustomerType: any;
    sendActivationEmail = false;
    setRandomPassword = true;
    passwordComplexityInfo = '';
    profilePicture: string;
    userGroup: any;
    allOrganizationUnits: OrganizationUnitDto[];
    memberedOrganizationUnits: string[];
    userMember: any;
    isTenant : boolean = false;
    constructor(
        injector: Injector,
        private _userService: UserServiceProxy,
        private _profileService: ProfileServiceProxy,
        private modalService: BsModalService
    ) {
        super(injector);
    }

    public selectedMember(params) {
        this.userMember = params;
        this.userGroup = params.value;
    }

    public checkDefaultValue(index: number) {
        this.userGroups.map((x, i) => {
            if (index != i) {
                x.isDefault = false;
            }
        });
    }

    public addUserGroups() {
        if (this.userMember) {
            let checkExist = this.checkIfExist(this.userGroups, "groupId", this.userMember.value);
            if (!checkExist.bool) {
                let isDefault = this.userGroups.length == 0 && this.userMember.obj.locationId ? true : false;
                this.userGroups.push(new UserGroupItems({
                    id: null,
                    groupId: this.userMember.value,
                    groupName: this.userMember.label,
                    isDefault: isDefault,
                    userId: null,
                    locationId: this.userMember.obj.locationId
                }));
            }
        }
        this.userGroup = undefined;
        this.userMember = null;
    }

    public removeUserGroup(index: number) {
        this.userGroups.splice(index, 1);
    }

    public deleteAllUserGroups() {
        this.userGroups = [];
    }


    selectVendorTypeModel: any;

    public vendorTypeChange(params) {
        this.selectVendorTypeModel = params;
    }

    public addVendorType() {
        if (this.selectVendorTypeModel) {
            let checkExist = this.vendorTypeMemebers.find(s => s.vendorTypeId == this.selectVendorTypeModel.value);
            if (!checkExist) {             
                this.vendorTypeMemebers.push(new VendorTypeMemberDto({
                    id: undefined,
                    vendorTypeId: this.selectVendorTypeModel.value,
                    vendorTypeName: this.selectVendorTypeModel.label,
                    memberId: undefined,
                }));
            }
        }
        this.selectVendorTypeModel = undefined;
    }

    public removeVendorType(index: number) {
        this.vendorTypeMemebers.splice(index, 1);
    }

    public deleteAllVendorType() {
        this.vendorTypeMemebers = [];
    }

    selectCustomerTypeModel: any;

    public customerTypeChange(params) {
        this.selectCustomerTypeModel = params;
    }

    public addCustomerType() {
        if (this.selectCustomerTypeModel) {
            let checkExist = this.customerTypeMemebers.find(s => s.customerTypeId == this.selectCustomerTypeModel.value);
            if (!checkExist) {
                this.customerTypeMemebers.push(new CustomerTypeMemberDto({
                    id: undefined,
                    customerTypeId: this.selectCustomerTypeModel.value,
                    customerTypeName: this.selectCustomerTypeModel.label,
                    memberId: undefined,
                }));
            }
        }
        this.selectCustomerTypeModel = undefined;
    }

    public removeCustomerType(index: number) {
        this.customerTypeMemebers.splice(index, 1);
    }

    public deleteAllCustomerType() {
        this.customerTypeMemebers = [];
    }

    show(userId?: number): void {
        if (!userId) {
            this.active = true;
            this.setRandomPassword = true;
            this.sendActivationEmail = false;
        }

        this._userService.getUserForEdit(userId).subscribe(userResult => {
            this.user = userResult.user;
            this.roles = userResult.roles;

            if (this.user.emailAddress != null) {
                if (!this.user.emailAddress.endsWith('@DefaultNoEmailDomain.com')) {
                    this.useEmail = true;
                } else {

                    this.useEmail = false;
                }
            }
            this.isTenant = this.appSession.tenantId != null ? true : false;
            this.canChangeUserName = this.user.userName !== AppConsts.userManagement.defaultAdminUserName;
            this.userGroups = userResult.userGroups;
            this.allOrganizationUnits = userResult.allOrganizationUnits;
            this.memberedOrganizationUnits = userResult.memberedOrganizationUnits;
            setTimeout(() => {
            this.getProfilePicture(userResult.profilePictureId);
          }, 10);
            this.vendorTypeMemebers = userResult.vendorTypeMembers;
            this.isSpecificVendorType = userResult.isSpecificVendorType;
            this.customerTypeMemebers = userResult.customerTypeMembers;
            this.isSpecificCustomerType = userResult.isSpecificCustomerType;

            if (userId) {
                this.active = true;

                setTimeout(() => {
                    this.setRandomPassword = false;
                }, 0);

                this.sendActivationEmail = false;
            }

            this._profileService.getPasswordComplexitySetting().subscribe(passwordComplexityResult => {
                this.passwordComplexitySetting = passwordComplexityResult.setting;
                this.setPasswordComplexityInfo();
                this.modal.show();
            });
        });
    }

    setPasswordComplexityInfo(): void {

        this.passwordComplexityInfo = '<ul>';

        if (this.passwordComplexitySetting.requireDigit) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireDigit_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requireLowercase) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireLowercase_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requireUppercase) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireUppercase_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requireNonAlphanumeric) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireNonAlphanumeric_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requiredLength) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequiredLength_Hint', this.passwordComplexitySetting.requiredLength) + '</li>';
        }

        this.passwordComplexityInfo += '</ul>';
    }

    getProfilePicture(profilePictureId: string): void {
        this.user.userProfile = profilePictureId;
        this.loadImage(profilePictureId);
    }



    loadImage(imageId: string) {
        let image = document.getElementById('editImage') as HTMLImageElement;
        if (!image) return;

        if (imageId ) {
            this.download(imageId, "blob", result => {
                image.src = URL.createObjectURL(result);             
            });
        }
        else {
            image.src = this.blankItemImageUrl;
          
        }
      
    }

    fileChange(image: HTMLImageElement, event: Event) {
        let file = event.currentTarget as HTMLInputElement;
        if (file && file.files.length) {
            image.src = window.URL.createObjectURL(file.files[0]);

            this.upload(file.files[0], 4, (result) => {
                this.user.userProfile = result.galleryId;
                this.notify.success(this.l("UploadSuccess"));
            })
        }
    }
    

    onShown(): void {
        //this.organizationUnitTree.data = <IOrganizationUnitsTreeComponentData>{
        //    allOrganizationUnits: this.allOrganizationUnits,
        //    selectedOrganizationUnits: this.memberedOrganizationUnits
        //};

        document.getElementById('Name').focus();
    }

    isSpecificVendorType: boolean = false;
    isSpecificCustomerType: boolean = false;


    checkValidation(count : any) {
        let modalRef = this.modalService.show(
            MessageConfirmComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md modal-dialog-centered',
                initialState: {
                    headerTitle: this.l('MaximumUserCount_Error_Detail_Header', count),
                    bodyTilte: this.l("MaximumUserCount_Error_Detail_Body"),
                },
                ignoreBackdropClick: true,
            }
        );
    }

    
    save(): void {

        if (this.isSpecificVendorType) {
            if (!this.vendorTypeMemebers.length) {
                this.message.error(this.l("PleaseSelectOneOrMoreVendorType"));
                return;
            }
        }
        else {
            this.vendorTypeMemebers = [];
        }

        if (this.isSpecificCustomerType) {
            if (!this.customerTypeMemebers.length) {
                this.message.error(this.l("PleaseSelectOneOrMoreCustomerType"));
                return;
            }
        }
        else {
            this.customerTypeMemebers = [];
        }


        let input = new CreateOrUpdateUserInput();
        input.user = this.user;
        input.user.userProfile = this.user.userProfile;
        input.userGroups = this.userGroups;
        input.vendorTypeMembers = this.vendorTypeMemebers;
        input.customerTypeMembers = this.customerTypeMemebers;
        input.isSpecificVendorType = this.vendorTypeMemebers.length > 0;
        input.isSpecificCustomerType = this.customerTypeMemebers.length > 0;
        input.useEmail = this.useEmail;
        if (input.useEmail === false) {//assign temp email
            input.user.emailAddress = input.user.userName + "@DefaultNoEmailDomain.com";
        }
        input.setRandomPassword = this.setRandomPassword;
        input.sendActivationEmail = this.sendActivationEmail;
        input.assignedRoleNames =
            _.map(
                _.filter(this.roles, { isAssigned: true }), role => role.roleName
            );

        //input.organizationUnits = this.organizationUnitTree.getSelectedOrganizations();

        this.saving = true;
        if(!this.isTenant){
            this._userService.createOrUpdateUser(input)
            .pipe(finalize(() => { this.saving = false; }))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            });
        }
        else {
            this._userService.checkMaxUserCountAsync()
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                if (result.maxCount > 0 && result.maxCount <= result.maxCurrentCount && input.user.id == null) {
                    this.checkValidation(result.maxCount);
                }
                else {
                    this._userService.createOrUpdateUser(input)
                    .pipe(finalize(() => { this.saving = false; }))
                    .subscribe(() => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.close();
                        this.modalSave.emit(null);
                    });
                }
            });
        }
     
        
    }

    close(): void {
        this.active = false;
        this.modal.hide();
    }

    getAssignedRoleCount(): number {
        return _.filter(this.roles, { isAssigned: true }).length;
    }
}
